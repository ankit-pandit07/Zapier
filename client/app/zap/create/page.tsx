"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BACKEND_URL } from "../../config";

const AVAILABLE_TRIGGERS = [
    { id: "webhook", name: "Webhook", icon: "🔗", desc: "Catch a webhook payload" }
];

const AVAILABLE_ACTIONS = [
    { id: "email", name: "Send Email", icon: "📧", desc: "Send an email notification" },
    { id: "http", name: "HTTP Request", icon: "🌐", desc: "Make an external API call" }
];

export default function CreateZap() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [selectedTrigger, setSelectedTrigger] = useState("");
    const [selectedActions, setSelectedActions] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        const token = localStorage.getItem("token");
        
        try {
            const res = await fetch(`${BACKEND_URL}/zap`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token || ""
                },
                body: JSON.stringify({
                    availableTriggerId: selectedTrigger,
                    triggerMetadata: {},
                    actions: selectedActions.map(actionId => ({
                        availableActionId: actionId,
                        actionMetadata: {}
                    }))
                })
            });

            if (res.ok) {
                router.push("/dashboard");
            } else {
                alert("Failed to create Zap");
            }
        } catch(e) {
            alert("Error creating Zap");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-white mb-8 text-center">Create a new Zap</h1>
            
            <div className="flex flex-col gap-6 relative">
                {/* Trigger Section */}
                <div className={`p-6 rounded-2xl border ${step >= 1 ? 'bg-zinc-900 border-orange-500/50' : 'bg-zinc-900/50 border-zinc-800'}`}>
                    <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-orange-500">1</span>
                        When this happens...
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {AVAILABLE_TRIGGERS.map(t => (
                            <button
                                key={t.id}
                                onClick={() => { setSelectedTrigger(t.id); setStep(2); }}
                                className={`p-4 rounded-xl border text-left transition-all ${selectedTrigger === t.id ? 'border-orange-500 bg-orange-500/10' : 'border-zinc-700 hover:border-zinc-500 bg-zinc-800/50'}`}
                            >
                                <div className="text-2xl mb-2">{t.icon}</div>
                                <div className="font-medium text-white">{t.name}</div>
                                <div className="text-sm text-zinc-400 mt-1">{t.desc}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Connecting Line */}
                {step >= 2 && <div className="w-px h-8 bg-zinc-700 mx-auto"></div>}

                {/* Actions Section */}
                {step >= 2 && (
                    <div className="p-6 rounded-2xl border bg-zinc-900 border-zinc-700">
                        <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-orange-500">2</span>
                            Do this...
                        </h2>
                        
                        <div className="space-y-4">
                            {selectedActions.map((actionId, index) => {
                                const action = AVAILABLE_ACTIONS.find(a => a.id === actionId);
                                return (
                                    <div key={index} className="p-4 rounded-xl border border-zinc-700 bg-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="text-2xl">{action?.icon}</div>
                                            <div>
                                                <div className="font-medium text-white">{action?.name}</div>
                                                <div className="text-xs text-zinc-500">Step {index + 1}</div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => setSelectedActions(prev => prev.filter((_, i) => i !== index))}
                                            className="text-zinc-500 hover:text-red-400"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                );
                            })}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                {AVAILABLE_ACTIONS.map(a => (
                                    <button
                                        key={a.id}
                                        onClick={() => setSelectedActions(prev => [...prev, a.id])}
                                        className="p-4 rounded-xl border border-zinc-700 border-dashed hover:border-orange-500 hover:bg-orange-500/5 text-left transition-all"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="text-xl">{a.icon}</div>
                                            <div className="font-medium text-zinc-300">Add {a.name}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {selectedTrigger && selectedActions.length > 0 && (
                <div className="mt-12 flex justify-end">
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="px-8 py-3 bg-orange-600 hover:bg-orange-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-orange-500/20 disabled:opacity-50"
                    >
                        {saving ? "Publishing..." : "Publish Zap"}
                    </button>
                </div>
            )}
        </div>
    );
}
