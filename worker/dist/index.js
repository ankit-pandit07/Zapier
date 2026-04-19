"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const kafkajs_1 = require("kafkajs");
const client_1 = require("@prisma/client");
const TOPIC_NAME = "zap-events";
const client = new client_1.PrismaClient();
const kafka = new kafkajs_1.Kafka({
    clientId: 'outbox-processor',
    brokers: ['localhost:9092']
});
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const consumer = kafka.consumer({ groupId: "main-worker" });
        yield consumer.connect();
        yield consumer.subscribe({ topic: TOPIC_NAME, fromBeginning: true });
        yield consumer.run({
            eachMessage: (_a) => __awaiter(this, [_a], void 0, function* ({ topic, partition, message }) {
                var _b;
                const zapRunId = (_b = message.value) === null || _b === void 0 ? void 0 : _b.toString();
                if (!zapRunId)
                    return;
                console.log(`[Worker] Received zapRunId: ${zapRunId} from partition ${partition}`);
                try {
                    // Fetch the ZapRun
                    const zapRun = yield client.zapRun.findFirst({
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
                        console.log(`[Worker] Warning: ZapRun or Zap not found for ID: ${zapRunId}`);
                        return;
                    }
                    // Mark ZapRun as RUNNING
                    yield client.zapRun.update({
                        where: { id: zapRunId },
                        data: { status: 'RUNNING' }
                    });
                    console.log(`[Worker] Executing Zap: ${zapRun.zap.id} with ${zapRun.zap.actions.length} actions`);
                    let currentData = zapRun.metadata; // Initial data from trigger
                    let runFailed = false;
                    for (const action of zapRun.zap.actions) {
                        console.log(`[Worker] Executing Action: ${action.type.name} (ID: ${action.id})`);
                        // Create ActionRun DB entry
                        const actionRun = yield client.actionRun.create({
                            data: {
                                zapRunId: zapRunId,
                                actionId: action.id,
                                status: 'RUNNING',
                            }
                        });
                        const { executeAction } = yield Promise.resolve().then(() => __importStar(require('./executors')));
                        // Execute the action
                        const result = yield executeAction(action.id, action.type.name, {
                            metadata: typeof action.metadata === 'object' ? action.metadata : {},
                            input: currentData
                        });
                        if (result.success) {
                            console.log(`[Worker] Successfully executed Action: ${action.type.name}`);
                            currentData = result.data; // Pass output to next action
                            yield client.actionRun.update({
                                where: { id: actionRun.id },
                                data: {
                                    status: 'COMPLETED',
                                    logs: result.logs
                                }
                            });
                        }
                        else {
                            console.log(`[Worker] Failed Action: ${action.type.name}`);
                            runFailed = true;
                            yield client.actionRun.update({
                                where: { id: actionRun.id },
                                data: {
                                    status: 'FAILED',
                                    error: result.error,
                                    logs: result.logs
                                }
                            });
                            break; // Stop execution on failure
                        }
                    }
                    // Finalize ZapRun status
                    yield client.zapRun.update({
                        where: { id: zapRunId },
                        data: { status: runFailed ? 'FAILED' : 'COMPLETED' }
                    });
                    console.log(`[Worker] ZapRun ${zapRunId} finished with status: ${runFailed ? 'FAILED' : 'COMPLETED'}`);
                }
                catch (error) {
                    console.error(`[Worker] Critical error processing zapRunId: ${zapRunId}`, error);
                    try {
                        yield client.zapRun.update({
                            where: { id: zapRunId },
                            data: { status: 'FAILED' }
                        });
                    }
                    catch (e) { }
                }
                yield consumer.commitOffsets([{
                        topic: TOPIC_NAME,
                        partition: partition,
                        offset: (parseInt(message.offset) + 1).toString()
                    }]);
            }),
        });
    });
}
main();
