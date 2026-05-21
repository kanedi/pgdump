'use client';

import { useState, useRef, useEffect } from 'react';

interface Connection {
  id: string;
  name: string;
  type: string;
  host: string;
  port: number;
  containerName: string;
  isActive: boolean;
}

export default function ConnectionSwitcher({
  connections,
  activeId,
  onSwitch,
  onManage,
}: {
  connections: Connection[];
  activeId: string | null;
  onSwitch: (id: string) => void;
  onManage: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const active = connections.find((c) => c.id === activeId);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all text-xs"
      >
        <div className="flex items-center gap-2 min-w-0 max-w-[160px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
          <span className="text-white/70 truncate">{active?.name || 'Select Connection'}</span>
        </div>
        <svg className={`w-3 h-3 text-white/40 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-72 bg-surface border border-white/10 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden z-50">
          <div className="p-2 border-b border-white/5">
            <p className="px-2 py-1 text-[10px] text-white/30 uppercase tracking-wider font-semibold">Connections</p>
          </div>
          <div className="p-1 max-h-64 overflow-y-auto">
            {connections.map((conn) => (
              <button
                key={conn.id}
                onClick={() => {
                  onSwitch(conn.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  conn.id === activeId
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-white/60 hover:bg-white/5 hover:text-white/80'
                }`}
              >
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${conn.id === activeId ? 'bg-emerald-500' : 'bg-white/20'}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{conn.name}</p>
                  <p className="text-[10px] text-white/30 truncate">
                    {conn.type === 'docker' ? `🐳 ${conn.containerName}` : `${conn.host}:${conn.port}`}
                  </p>
                </div>
                {conn.id === activeId && (
                  <svg className="w-4 h-4 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-white/5">
            <button
              onClick={() => {
                setOpen(false);
                onManage();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/5 transition-all text-xs"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Manage Connections
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
