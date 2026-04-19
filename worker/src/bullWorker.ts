import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { PrismaClient } from "@prisma/client";

const client = new PrismaClient();

const connection = new IORedis({
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null,
});

export const bullWorker = new Worker("zap-execution-queue", async (job: Job) => {
    const { zapRunId } = job.data;
    console.log(`[BullMQ] Processing Job ${job.id} for ZapRun: ${zapRunId} (Attempt: ${job.attemptsMade + 1})`);

    // Fetch the ZapRun
    const zapRun = await client.zapRun.findFirst({
        where: { id: zapRunId },
        include: {
            zap: {
                include: {
                    actions: {
                        include: { type: true },
                        orderBy: { sortingOrder: 'asc' }
                    }
                }
            }
        }
    });

    if (!zapRun || !zapRun.zap) {
        throw new Error(`ZapRun or Zap not found for ID: ${zapRunId}`);
    }

    // Mark ZapRun as RUNNING
    await client.zapRun.update({
        where: { id: zapRunId },
        data: { status: 'RUNNING' }
    });

    console.log(`[BullMQ] Executing Zap: ${zapRun.zap.id} with ${zapRun.zap.actions.length} actions`);
    
    let currentData = zapRun.metadata; 
    let runFailed = false;

    // Use dynamic import or require for executors to avoid circular deps
    const { executeAction } = await import('./executors');

    for (const action of zapRun.zap.actions) {
        console.log(`[BullMQ] Executing Action: ${action.type.name} (ID: ${action.id})`);
        
        const actionRun = await client.actionRun.create({
            data: {
                zapRunId: zapRunId,
                actionId: action.id,
                status: 'RUNNING',
            }
        });

        const result = await executeAction(action.id, action.type.name, {
            metadata: typeof action.metadata === 'object' ? action.metadata : {},
            input: currentData
        });

        if (result.success) {
            console.log(`[BullMQ] Successfully executed Action: ${action.type.name}`);
            currentData = result.data;

            await client.actionRun.update({
                where: { id: actionRun.id },
                data: {
                    status: 'COMPLETED',
                    logs: result.logs
                }
            });
        } else {
            console.log(`[BullMQ] Failed Action: ${action.type.name}`);
            runFailed = true;

            await client.actionRun.update({
                where: { id: actionRun.id },
                data: {
                    status: 'FAILED',
                    error: result.error,
                    logs: result.logs
                }
            });
            break; 
        }
    }

    if (runFailed) {
        // This throw triggers BullMQ retry mechanism
        throw new Error(`Job execution failed on one or more actions`);
    }

    // Finalize ZapRun status
    await client.zapRun.update({
        where: { id: zapRunId },
        data: { status: 'COMPLETED' }
    });
    console.log(`[BullMQ] ZapRun ${zapRunId} finished successfully.`);

}, { connection });

bullWorker.on('failed', async (job: Job | undefined, err: Error) => {
    if (!job) return;
    console.error(`[BullMQ] Job ${job.id} failed with error: ${err.message}`);
    // If it has exhausted all attempts, mark the ZapRun as FAILED
    if (job.attemptsMade >= (job.opts.attempts || 1)) {
        console.log(`[BullMQ] Job ${job.id} exhausted retries. Marking ZapRun ${job.data.zapRunId} as FAILED.`);
        try {
            await client.zapRun.update({
                where: { id: job.data.zapRunId },
                data: { status: 'FAILED' }
            });
        } catch(e) {}
    }
});
