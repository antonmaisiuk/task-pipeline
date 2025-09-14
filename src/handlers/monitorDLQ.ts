import { APIGatewayProxyHandler, SQSEvent } from "aws-lambda";
import { SQS } from "aws-sdk";

const sqs = new SQS();

/**
 * Step 4: DLQ Monitoring
 */
export const monitorDLQ = async (event: SQSEvent) => {
    for (const record of event.Records) {
        console.warn("DLQ task detected:", record.body);
    }
};
