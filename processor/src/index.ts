import { PrismaClient } from "@prisma/client";
import { Kafka } from "kafkajs";

const TOPIC_NAME="zap-events";
const client=new PrismaClient();

const kafka=new Kafka({
    clientId:'outbox-processor',
    brokers:['localhost:9092']
})

async function main(){
    const producer=kafka.producer();
    await producer.connect()


while(1){
    const pendingRows=await client.zapRunOutbox.findMany({
        where:{},
        take:10
    })

    if (pendingRows.length > 0) {
        console.log(`[Processor] Found ${pendingRows.length} pending Outbox events.`);

        producer.send({
            topic:TOPIC_NAME,
            messages:pendingRows.map(r=>{
                return {
                    value:r.zapRunId
                }
            })
        })

        console.log(`[Processor] Sent ${pendingRows.length} events to Kafka topic: ${TOPIC_NAME}`);

        await client.zapRunOutbox.deleteMany({
            where:{
                id:{
                    in:pendingRows.map(r=>r.id)
                }
            }
        })
        console.log(`[Processor] Deleted ${pendingRows.length} events from Outbox.`);
    }
    await new Promise(r=>setTimeout(r,3000))
}

}

main();