import { APIGatewayProxyHandler } from "aws-lambda";
import { SQS } from "aws-sdk";

const sqs = new SQS();

const QUEUE_URL = process.env.TASK_QUEUE_URL!;

/**
 * Step 1: Submit Task
 */
export const submitTask: APIGatewayProxyHandler = async (event) => {
    try {
        if (!event.body) {
            return { statusCode: 400, body: "Missing request body" };
        }

        const { taskId, payload } = JSON.parse(event.body);

        if (!taskId || !payload) {
            return { statusCode: 400, body: "taskId and payload are required" };
        }

        // Send task to SQS
        await sqs
            .sendMessage({
                QueueUrl: QUEUE_URL,
                MessageBody: JSON.stringify({ taskId, payload }),
            })
            .promise();

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Task submitted successfully", taskId }),
        };
    } catch (err) {
        console.error("Error submitting task:", err);
        return { statusCode: 500, body: "Internal server error" };
    }
};
