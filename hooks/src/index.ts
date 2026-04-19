import express from "express"
import { PrismaClient } from "@prisma/client"

const app = express();
const port=3000;
app.use(express());

const client=new PrismaClient();

//http://hooks.zapier.com/hooks/catch/123342/432342
app.post("/hooks/catch/:userId/:zapId",async(req,res)=>{
    const userId=req.params.userId;
    const zapId=req.params.zapId;
    const body=req.body

    console.log(`[Hooks] Received webhook for userId: ${userId}, zapId: ${zapId}`);
    
    //store in db a new trigger
    await client.$transaction(async tx=>{
        const run=await tx.zapRun.create({
            data:{
                zapId:zapId,
                metadata:body
            }
        });
        console.log(`[Hooks] Created ZapRun with ID: ${run.id}`);
        await tx.zapRunOutbox.create({
            data:{
                zapRunId:run.id
            }
        });
        console.log(`[Hooks] Pushed ZapRun ${run.id} to Outbox`);
    })
    res.json({
        message:"Message received"
    })
})

app.listen(port,()=>{
    console.log(`Server running on PORT ${port}`)
})