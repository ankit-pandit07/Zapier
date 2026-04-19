import { Router } from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "../db";

const router = Router();

// GET /api/v1/zap-runs
// List all runs for a user
router.get("/", authMiddleware, async (req, res) => {
    //@ts-ignore
    const id: string = req.id;
    const { status } = req.query;
    
    try {
        const whereClause: any = {
            zap: {
                userId: parseInt(id)
            }
        };

        if (status) {
            whereClause.status = status;
        }

        const zapRuns = await prismaClient.zapRun.findMany({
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
    } catch (err) {
        return res.status(500).json({ message: "Failed to fetch zap runs" });
    }
});

// GET /api/v1/zap-run/:id
// Detailed view of a run including action runs
router.get("/:id", authMiddleware, async (req, res) => {
    //@ts-ignore
    const userId: string = req.id;
    const { id } = req.params;

    try {
        const zapRun = await prismaClient.zapRun.findFirst({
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
    } catch (err) {
        return res.status(500).json({ message: "Failed to fetch zap run details" });
    }
});

export const zapRunRouter = router;
