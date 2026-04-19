"use client";
import { useEffect, useState } from "react";
import { BACKEND_URL } from "../config";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Zap {
    id: string;
    trigger: { type: { name: string, image: string } };
    actions: { type: { name: string, image: string } }[];
}

export default function Dashboard() {
    const [zaps, setZaps] = useState<Zap[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        fetch(`${BACKEND_URL}/zap`, {
            headers: { "Authorization": token }
        })
        .then(res => res.json())
        .then(data => {
            setZaps(data.zaps || []);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Your Zaps</h1>
                    <p className="text-zinc-400">Manage and monitor your automated workflows.</p>
                </div>
                <Link href="/zap/create" className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-orange-500/20">
                    + Create Zap
                </Link>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1,2,3].map(i => (
                        <div key={i} className="h-48 bg-zinc-900 animate-pulse rounded-xl border border-zinc-800"></div>
                    ))}
                </div>
            ) : zaps.length === 0 ? (
                <div className="text-center py-24 bg-zinc-900/30 border border-zinc-800 border-dashed rounded-2xl">
                    <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">⚡</span>
                    </div>
                    <h3 className="text-xl font-medium text-white mb-2">No Zaps yet</h3>
                    <p className="text-zinc-400 max-w-md mx-auto mb-6">Create your first automated workflow to connect your favorite apps and save time.</p>
                    <Link href="/zap/create" className="px-6 py-3 bg-white text-black hover:bg-gray-200 font-medium rounded-lg transition-colors">
                        Create your first Zap
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {zaps.map(zap => (
                        <div key={zap.id} className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-6 transition-all hover:shadow-xl hover:shadow-black/50 group">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex -space-x-4">
                                    <img src={zap.trigger.type.image} className="w-12 h-12 rounded-full border-4 border-zinc-900 bg-zinc-800" alt="trigger" />
                                    {zap.actions.map((action, idx) => (
                                        <img key={idx} src={action.type.image} className="w-12 h-12 rounded-full border-4 border-zinc-900 bg-zinc-800 z-10" alt="action" />
                                    ))}
                                </div>
                            </div>
                            
                            <h3 className="text-lg font-medium text-white mb-2 line-clamp-1">
                                {zap.trigger.type.name} to {zap.actions.map(a => a.type.name).join(" -> ")}
                            </h3>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-800">
                                <span className="text-xs text-zinc-500 font-mono">{zap.id.split('-')[0]}</span>
                                <Link href={`/zap-runs`} className="text-sm text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    View Logs →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
