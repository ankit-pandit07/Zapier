import { Queue } from "bullmq";
import IORedis from "ioredis";

// Reuse the Redis connection for both queue and worker
const connection = new IORedis({
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null,
});

export const zapExecutionQueue = new Queue("zap-execution-queue", {
    connection,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
    }
});
