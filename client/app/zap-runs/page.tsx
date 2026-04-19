"use client";
import { useEffect, useState } from "react";
import { BACKEND_URL } from "../../config";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ZapRun {
    id: string;
    createdAt: string;
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
    zap: {
        id: string;
        trigger: { type: { name: string } };
    };
}

export default function ZapRuns() {
    const [runs, setRuns] = useState<ZapRun[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>("");
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const url = filter ? `${BACKEND_URL}/zap-runs?status=${filter}` : `${BACKEND_URL}/zap-runs`;
        
        fetch(url, {
            headers: { "Authorization": token }
        })
        .then(res => res.json())
        .then(data => {
            setRuns(data.zapRuns || []);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [filter]);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'COMPLETED': return <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">Completed</span>;
            case 'FAILED': return <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full border border-red-500/20">Failed</span>;
            case 'RUNNING': return <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs font-medium rounded-full border border-blue-500/20 animate-pulse">Running</span>;
            default: return <span className="px-2 py-1 bg-zinc-500/10 text-zinc-400 text-xs font-medium rounded-full border border-zinc-500/20">Pending</span>;
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Execution Logs</h1>
                    <p className="text-zinc-400">Track the history and status of your automated workflows.</p>
                </div>
                
                <div className="flex gap-2">
                    {["", "COMPLETED", "FAILED"].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${filter === f ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-transparent text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
                        >
                            {f === "" ? "All" : f === "COMPLETED" ? "Success" : "Failed"}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-800 bg-zinc-900/50 text-sm font-medium text-zinc-400">
                    <div className="col-span-3">Run ID</div>
                    <div className="col-span-4">Zap Trigger</div>
                    <div className="col-span-3">Executed At</div>
                    <div className="col-span-2 text-right">Status</div>
                </div>
                
                {loading ? (
                    <div className="p-8 text-center text-zinc-500">Loading logs...</div>
                ) : runs.length === 0 ? (
                    <div className="p-12 text-center text-zinc-500">
                        <div className="text-4xl mb-4">📭</div>
                        <p>No execution logs found.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-zinc-800">
                        {runs.map(run => (
                            <Link 
                                href={`/zap-runs/${run.id}`} 
                                key={run.id}
                                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-zinc-800/50 transition-colors cursor-pointer group"
                            >
                                <div className="col-span-3 text-sm font-mono text-zinc-300 group-hover:text-orange-400 transition-colors">
                                    {run.id.split('-')[0]}...
                                </div>
                                <div className="col-span-4 text-sm text-white">
                                    {run.zap?.trigger?.type?.name || "Unknown Trigger"}
                                </div>
                                <div className="col-span-3 text-sm text-zinc-400">
                                    {new Date(run.createdAt).toLocaleString()}
                                </div>
                                <div className="col-span-2 text-right">
                                    {getStatusBadge(run.status)}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
