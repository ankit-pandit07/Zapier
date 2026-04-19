"use client";
import { useEffect, useState } from "react";
import { BACKEND_URL } from "../../../config";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface ActionRun {
    id: string;
    status: string;
    error: string | null;
    logs: string[];
    createdAt: string;
    action: {
        type: { name: string; image: string };
        sortingOrder: number;
    };
}

interface ZapRunDetail {
    id: string;
    status: string;
    createdAt: string;
    metadata: any;
    zap: {
        trigger: { type: { name: string; image: string } };
    };
    actionRuns: ActionRun[];
}

export default function ZapRunDetail() {
    const { id } = useParams();
    const router = useRouter();
    const [run, setRun] = useState<ZapRunDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        fetch(`${BACKEND_URL}/zap-runs/${id}`, {
            headers: { "Authorization": token }
        })
        .then(res => res.json())
        .then(data => {
            setRun(data.zapRun);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [id]);

    if (loading) {
        return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-zinc-500">Loading details...</div>;
    }

    if (!run) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center">
                <h1 className="text-2xl text-white mb-4">Run not found</h1>
                <Link href="/zap-runs" className="text-orange-500 hover:underline">← Back to logs</Link>
            </div>
        );
    }

    const getStatusIcon = (status: string) => {
        if (status === 'COMPLETED') return <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center border border-green-500/50">✓</div>;
        if (status === 'FAILED') return <div className="w-8 h-8 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center border border-red-500/50">✕</div>;
        return <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center border border-blue-500/50 animate-pulse">↻</div>;
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <Link href="/zap-runs" className="text-sm text-zinc-400 hover:text-white mb-8 inline-flex items-center gap-2 transition-colors">
                ← Back to all runs
            </Link>

            <div className="flex items-center gap-6 mb-12 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                        Execution Details
                        {run.status === 'COMPLETED' && <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">Success</span>}
                        {run.status === 'FAILED' && <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full border border-red-500/20">Failed</span>}
                        {run.status === 'RUNNING' && <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs font-medium rounded-full border border-blue-500/20 animate-pulse">Running</span>}
                    </h1>
                    <p className="text-zinc-400 text-sm font-mono">{run.id}</p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-zinc-400">Started at</div>
                    <div className="text-white font-medium">{new Date(run.createdAt).toLocaleString()}</div>
                </div>
            </div>

            <div className="relative pl-8 border-l border-zinc-800 ml-4 space-y-12">
                
                {/* Trigger Step */}
                <div className="relative">
                    <div className="absolute -left-12 top-1 bg-[#0a0a0a] py-2">
                        {getStatusIcon('COMPLETED')}
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <div className="flex items-center gap-4 mb-4">
                            <img src={run.zap.trigger.type.image} className="w-10 h-10 rounded-full bg-zinc-800 p-1" alt="trigger" />
                            <div>
                                <h3 className="text-white font-medium">Trigger: {run.zap.trigger.type.name}</h3>
                                <div className="text-xs text-zinc-500">Payload Received</div>
                            </div>
                        </div>
                        <div className="bg-black/50 p-4 rounded-lg font-mono text-xs text-zinc-400 overflow-x-auto border border-zinc-800/50">
                            <pre>{JSON.stringify(run.metadata, null, 2)}</pre>
                        </div>
                    </div>
                </div>

                {/* Actions Steps */}
                {run.actionRuns.map((ar, idx) => (
                    <div key={ar.id} className="relative">
                        <div className="absolute -left-12 top-1 bg-[#0a0a0a] py-2">
                            {getStatusIcon(ar.status)}
                        </div>
                        <div className={`bg-zinc-900 border p-6 rounded-xl ${ar.status === 'FAILED' ? 'border-red-500/50' : 'border-zinc-800'}`}>
                            <div className="flex items-center gap-4 mb-4">
                                <img src={ar.action.type.image} className="w-10 h-10 rounded-full bg-zinc-800 p-1" alt="action" />
                                <div>
                                    <h3 className="text-white font-medium">Action {idx + 1}: {ar.action.type.name}</h3>
                                    <div className="text-xs text-zinc-500">{new Date(ar.createdAt).toLocaleString()}</div>
                                </div>
                            </div>
                            
                            {ar.error && (
                                <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">
                                    <strong>Error:</strong> {ar.error}
                                </div>
                            )}

                            {ar.logs && (ar.logs as string[]).length > 0 && (
                                <div className="bg-black/50 p-4 rounded-lg font-mono text-xs text-zinc-400 overflow-x-auto border border-zinc-800/50">
                                    <div className="text-zinc-600 mb-2">// Execution Logs</div>
                                    <ul className="space-y-1">
                                        {(ar.logs as string[]).map((log, i) => (
                                            <li key={i}>&gt; {log}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
