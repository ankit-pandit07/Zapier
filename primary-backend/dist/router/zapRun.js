"use strict";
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
exports.zapRunRouter = void 0;
const express_1 = require("express");
const middleware_1 = require("../middleware");
const db_1 = require("../db");
const router = (0, express_1.Router)();
// GET /api/v1/zap-runs
// List all runs for a user
router.get("/", middleware_1.authMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    //@ts-ignore
    const id = req.id;
    const { status } = req.query;
    try {
        const whereClause = {
            zap: {
                userId: parseInt(id)
            }
        };
        if (status) {
            whereClause.status = status;
        }
        const zapRuns = yield db_1.prismaClient.zapRun.findMany({
            where: whereClause,
            include: {
                zap: {
                    select: { id: true, trigger: { include: { type: true } } }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        return res.json({ zapRuns });
    }
    catch (err) {
        return res.status(500).json({ message: "Failed to fetch zap runs" });
    }
}));
// GET /api/v1/zap-run/:id
// Detailed view of a run including action runs
router.get("/:id", middleware_1.authMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    //@ts-ignore
    const userId = req.id;
    const { id } = req.params;
    try {
        const zapRun = yield db_1.prismaClient.zapRun.findFirst({
            where: {
                id,
                zap: {
                    userId: parseInt(userId)
                }
            },
            include: {
                zap: {
                    include: {
                        trigger: { include: { type: true } },
                        actions: { include: { type: true } }
                    }
                },
                actionRuns: {
                    include: {
                        action: { include: { type: true } }
                    },
                    orderBy: {
                        createdAt: 'asc'
                    }
                }
            }
        });
        if (!zapRun) {
            return res.status(404).json({ message: "Zap run not found" });
        }
        return res.json({ zapRun });
    }
    catch (err) {
        return res.status(500).json({ message: "Failed to fetch zap run details" });
    }
}));
exports.zapRunRouter = router;
