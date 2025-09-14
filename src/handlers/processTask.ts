import { SQSEvent } from "aws-lambda";
import { SQS } from "aws-sdk";

const sqs = new SQS();

/**
 * Step 2+3: Process Task with random failure
 */
export const processTask = async (event: SQSEvent) => {
    for (const record of event.Records) {
        try {
            const body = JSON.parse(record.body);
            console.log("Processing task:", body);

            // Failure simulation ~30%
            if (Math.random() < 0.3) {
                throw new Error("Simulated random failure");
            }

            // processing simulation
            await new Promise((resolve) => setTimeout(resolve, 1000));

            console.log(`Task ${body.taskId} processed successfully`);
        } catch (err) {
            const receiveCount = Number(record.attributes.ApproximateReceiveCount);
            const delay = Math.pow(2, receiveCount) * 2; // exponential backoff

            console.error(`Task ${JSON.parse(record.body).taskId} failed (attempt ${receiveCount}). Retrying in ${delay}s`);

            await sqs.changeMessageVisibility({
                QueueUrl: process.env.TASK_QUEUE_URL!,
                ReceiptHandle: record.receiptHandle,
                VisibilityTimeout: delay,
            }).promise();

            // Error for SQS Lambda retry
            throw err;
        }
    }
};
