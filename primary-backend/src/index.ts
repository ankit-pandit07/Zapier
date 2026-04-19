import express from "express";
import { userRouter } from "./router/user";
import { zapRouter } from "./router/zap";
import { zapRunRouter } from "./router/zapRun";
import cors from "cors"


const app = express();
app.use(express.json()); 
app.use(cors())

app.use("/api/v1/user",userRouter)
app.use("/api/v1/zap",zapRouter)
app.use("/api/v1/zap-runs", zapRunRouter)

app.listen(3000, () => console.log("Server running on PORT 3000"));