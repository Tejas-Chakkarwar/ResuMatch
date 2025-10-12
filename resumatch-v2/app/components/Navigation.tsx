"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-black/40 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/50">
              <span className="text-white text-2xl font-bold">R</span>
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              ResuMatch
            </h1>
            <p className="text-xs text-purple-300 font-medium">AI Career Intelligence</p>
          </div>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/"
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              pathname === '/'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            Job Matching
          </Link>
          <Link
            href="/resume-tool"
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              pathname === '/resume-tool'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            Resume Tool
          </Link>
          <Link
            href="/resume-optimizer"
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              pathname === '/resume-optimizer'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            Resume Optimizer
          </Link>
        </div>
      </div>
    </nav>
  );
}
