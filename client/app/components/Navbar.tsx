"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
      <Link href="/" className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
        <span className="bg-orange-500 text-white px-2 py-1 rounded text-lg">Z</span>
        ZapierClone
      </Link>
      
      <div className="flex gap-4 items-center">
        {isAuthenticated ? (
          <>
            <Link href="/dashboard" className="text-sm text-gray-300 hover:text-white transition-colors">Dashboard</Link>
            <Link href="/zap-runs" className="text-sm text-gray-300 hover:text-white transition-colors">Execution Logs</Link>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-md transition-all"
            >
              Logout
            </button>
            <Link 
              href="/zap/create"
              className="px-4 py-2 text-sm font-medium bg-orange-600 hover:bg-orange-500 text-white rounded-md transition-all"
            >
              + Create Zap
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors">Login</Link>
            <Link 
              href="/signup"
              className="px-4 py-2 text-sm font-medium bg-white text-black hover:bg-gray-200 rounded-md transition-all"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
