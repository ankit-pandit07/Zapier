import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
            Automate your work.<br/>
            <span className="text-orange-500">Without the work.</span>
        </h1>
        <p className="text-xl text-zinc-400 mb-10 max-w-2xl">
            Connect your favorite apps and automate workflows in minutes. No coding required. Build custom logic, set triggers, and let the platform do the rest.
        </p>
        <div className="flex items-center gap-4">
            <Link 
                href="/signup" 
                className="px-8 py-4 bg-orange-600 hover:bg-orange-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-orange-500/20 text-lg"
            >
                Get Started Free
            </Link>
            <Link 
                href="/login" 
                className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-medium rounded-xl transition-all text-lg"
            >
                Login
            </Link>
        </div>
    </div>
  );
}
