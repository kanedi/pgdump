'use client';

import Link from 'next/link';

interface Database {
  name: string;
  owner: string;
  encoding: string;
  size: string;
  tablesCount: number;
}

export default function DatabaseCard({ db, onDump }: { db: Database; onDump: (name: string) => void }) {
  const sizeNum = parseFloat(db.size);
  const isLarge = db.size.includes('GB') && sizeNum > 1;

  return (
    <Link
      href={`/databases/${encodeURIComponent(db.name)}`}
      className="block bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 hover:border-emerald-500/40 hover:bg-white/[0.07] transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center group-hover:from-emerald-500/30 group-hover:to-cyan-500/30 transition-all">
            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm group-hover:text-emerald-300 transition-colors">{db.name}</h3>
            <p className="text-white/40 text-xs">Owner: {db.owner}</p>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDump(db.name);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all opacity-0 group-hover:opacity-100"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Dump
        </button>
      </div>

      <div className="flex gap-4 text-xs">
        <div className="flex items-center gap-1.5 text-white/50">
          <svg className="w-3.5 h-3.5 text-purple-400/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <span className={isLarge ? 'text-amber-400 font-medium' : ''}>{db.size}</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/50">
          <svg className="w-3.5 h-3.5 text-blue-400/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span>{db.tablesCount} tables</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/50">
          <svg className="w-3.5 h-3.5 text-zinc-400/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <span>{db.encoding}</span>
        </div>
      </div>
    </Link>
  );
}
