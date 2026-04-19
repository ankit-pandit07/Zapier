import {Kafka} from "kafkajs"
import { PrismaClient } from "@prisma/client";
import { zapExecutionQueue } from "./queue";
import "./bullWorker"; // Import to start the BullMQ worker

const TOPIC_NAME="zap-events";
const client=new PrismaClient();

const kafka=new Kafka({
    clientId:'outbox-processor',
    brokers:['localhost:9092']
})

async function main(){
        const consumer=kafka.consumer({groupId:"main-worker"})
        await consumer.connect();
        
        await consumer.subscribe({topic:TOPIC_NAME,fromBeginning:true})
        await consumer.run({
            eachMessage:async({topic,partition,message})=>{
                const zapRunId = message.value?.toString();
                if (!zapRunId) return;

                console.log(`[Kafka Consumer] Received zapRunId: ${zapRunId} from partition ${partition}`);

                try {
                    // Enqueue job to BullMQ
                    await zapExecutionQueue.add("process-zap", { zapRunId });
                    console.log(`[Kafka Consumer] Enqueued ZapRun ${zapRunId} to BullMQ`);
                } catch (error: any) {
                    console.error(`[Kafka Consumer] Failed to enqueue zapRunId: ${zapRunId}`, error);
                }

                await consumer.commitOffsets([{
                    topic:TOPIC_NAME,
                    partition:partition,
                    offset:(parseInt(message.offset)+1).toString()
                }])
            },
        })
    }
main();