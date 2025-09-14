# Task Pipeline Service

This project implements a simple task submission and processing pipeline using **AWS Lambda**, **SQS**, **Dead Letter Queue (DLQ)**, and **Serverless Framework** with **TypeScript**.

---

## 🚀 Setup Instructions

### 0. Project Structure
```
.
├── serverless.yml
├── package.json
├── tsconfig.json
├── src
│   └── handlers
│       └── submitTask.ts   # submitTask Lambda
│       └── processTask.ts   # processTask Lambda
│       └── monitorDLQ.ts   # monitorDLQ Lambda
├── .gitignore
└── README.md
```

### 1. Prerequisites
- Node.js
- NPM or Yarn
- Serverless Framework CLI
- AWS CLI configured with access to your account

### 2. Install dependencies
```bash
npm install
```

### 3. Configure AWS credentials
Set your AWS access key, secret key, region (e.g., eu-north-1), and default output format (e.g., json).

```bash 
aws configure
```

### 4. Deploy the service
```bash
sls deploy
```

### 5. Environment Variables
* TASK_QUEUE_URL → automatically set via CloudFormation outputs
* DLQ_URL → automatically set via CloudFormation outputs

### 6. Architecture Overview
````
+------------+        +----------------+        +----------------+
|  Client    | --->   | submitTask API | --->   |  TaskQueue     |
+------------+        +----------------+        +----------------+
                                                | maxReceiveCount=2
                                                | RedrivePolicy -> DLQ
                                                +----------------+
                                                        |
                                                        v
                                                +----------------+
                                                | processTask    |
                                                | Lambda         |
                                                | (simulates     |
                                                | task processing|
                                                +----------------+
                                                        |
                               Success: message deleted | Failure: message returned to queue
                                                        v
                                                +----------------+
                                                | Dead Letter    |
                                                | Queue (DLQ)    |
                                                +----------------+
                                                        |
                                                        v
                                                +----------------+
                                                | dlqMonitor     |
                                                | Lambda         |
                                                | (logs failed   |
                                                | tasks)         |
                                                +----------------+                                        
````
* **submitTask** – API endpoint to submit a task with taskId and payload.
* **processTask** – Lambda function triggered by SQS; simulates processing and randomly fails 30% of tasks. Implements **exponential backoff**.
* **TaskQueue** – SQS standard queue for tasks.
* **Dead Letter Queue (DLQ)** – receives messages that fail after maxReceiveCount attempts.
* **dlqMonitor** – Lambda function that polls DLQ and logs task details to CloudWatch.

### 7. Testing Instructions

1. Submit a task via API:

```bash
curl -X POST https://<api-gateway-url>/task \
-H "Content-Type: application/json" \
-d '{"taskId":"123","payload":{"foo":"bar"}}'
```

2. Check CloudWatch logs for:
* `processTask` Lambda – to see processing and simulated failures.
* `dlqMonitor` Lambda – to see failed tasks logged from DLQ.

3. Optionally check SQS directly:

```bash
aws sqs get-queue-attributes --queue-url <TASK_QUEUE_URL> --attribute-names All
aws sqs get-queue-attributes --queue-url <DLQ_URL> --attribute-names All
```
