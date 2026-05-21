'use client';

import { useState, useEffect } from 'react';

interface ConnectionForm {
  name: string;
  type: 'docker' | 'direct';
  host: string;
  port: number;
  user: string;
  password: string;
  containerName: string;
}

interface Connection extends ConnectionForm {
  id: string;
  isActive: boolean;
}

const emptyForm: ConnectionForm = {
  name: '',
  type: 'docker',
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '',
  containerName: '',
};

export default function ConnectionManager({
  open,
  onClose,
  onConnectionsChange,
}: {
  open: boolean;
  onClose: () => void;
  onConnectionsChange: () => void;
}) {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ConnectionForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConnections = async () => {
    try {
      const res = await fetch('/api/connections');
      const data = await res.json();
      setConnections(Array.isArray(data) ? data : []);
    } catch {
      setConnections([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setLoading(true);
      fetchConnections();
    }
  }, [open]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const url = editingId ? `/api/connections/${editingId}` : '/api/connections';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await fetchConnections();
      onConnectionsChange();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (conn: Connection) => {
    setForm({
      name: conn.name,
      type: conn.type,
      host: conn.host,
      port: conn.port,
      user: conn.user,
      password: '',
      containerName: conn.containerName,
    });
    setEditingId(conn.id);
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this connection?')) return;
    try {
      const res = await fetch(`/api/connections/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to delete');
      }
      await fetchConnections();
      onConnectionsChange();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSetActive = async (id: string) => {
    try {
      await fetch('/api/connections/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      await fetchConnections();
      onConnectionsChange();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleTestConnection = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      if (data.connected) {
        alert(`✅ Connected!\nVersion: ${data.version?.split(',')[0]}`);
      } else {
        alert(`❌ Failed: ${data.error}`);
      }
    } catch (err: any) {
      alert(`❌ Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Manage Connections</h2>
              <p className="text-[10px] text-white/30">Add, edit, or switch PostgreSQL connections</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-white/30 hover:text-white/60 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
            {error}
          </div>
        )}

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {!showForm ? (
            <>
              {/* Connection List */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-4 animate-pulse">
                      <div className="h-4 w-32 bg-white/10 rounded mb-2" />
                      <div className="h-3 w-48 bg-white/5 rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {connections.map((conn) => (
                    <div
                      key={conn.id}
                      className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                        conn.isActive
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          onClick={() => handleSetActive(conn.id)}
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            conn.isActive
                              ? 'border-emerald-500 bg-emerald-500'
                              : 'border-white/20 hover:border-white/40'
                          }`}
                        >
                          {conn.isActive && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${conn.isActive ? 'text-emerald-300' : 'text-white/70'}`}>
                              {conn.name}
                            </p>
                            {conn.isActive && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-medium">ACTIVE</span>
                            )}
                          </div>
                          <p className="text-xs text-white/30 mt-0.5">
                            {conn.type === 'docker'
                              ? `🐳 ${conn.containerName} · ${conn.user}@${conn.host}:${conn.port}`
                              : `🔗 ${conn.user}@${conn.host}:${conn.port}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                        <button
                          onClick={() => handleEdit(conn)}
                          className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        {conn.id !== 'default' && (
                          <button
                            onClick={() => handleDelete(conn.id)}
                            className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => {
                  setForm(emptyForm);
                  setEditingId(null);
                  setShowForm(true);
                  setError(null);
                }}
                className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 hover:bg-white/[0.02] transition-all text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add New Connection
              </button>
            </>
          ) : (
            /* Form */
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs text-white/40 font-medium mb-1.5">Connection Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Production DB"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs text-white/40 font-medium mb-1.5">Connection Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as 'docker' | 'direct' })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm focus:outline-none focus:border-emerald-500/40 transition-all"
                  >
                    <option value="docker">🐳 Docker Container</option>
                    <option value="direct">🔗 Direct Connection</option>
                  </select>
                </div>

                {form.type === 'docker' && (
                  <div>
                    <label className="block text-xs text-white/40 font-medium mb-1.5">Container Name</label>
                    <input
                      type="text"
                      value={form.containerName}
                      onChange={(e) => setForm({ ...form, containerName: e.target.value })}
                      placeholder="e.g. postgres-kane"
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                    />
                  </div>
                )}

                {form.type === 'direct' && (
                  <>
                    <div>
                      <label className="block text-xs text-white/40 font-medium mb-1.5">Host</label>
                      <input
                        type="text"
                        value={form.host}
                        onChange={(e) => setForm({ ...form, host: e.target.value })}
                        placeholder="localhost"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/40 font-medium mb-1.5">Port</label>
                      <input
                        type="number"
                        value={form.port}
                        onChange={(e) => setForm({ ...form, port: parseInt(e.target.value) || 5432 })}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-white/40 font-medium mb-1.5">Username</label>
                  <input
                    type="text"
                    value={form.user}
                    onChange={(e) => setForm({ ...form, user: e.target.value })}
                    placeholder="postgres"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/40 font-medium mb-1.5">Password</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingId ? '(unchanged)' : 'Enter password'}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.07] transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSave}
                  disabled={saving || !form.name}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {editingId ? 'Update Connection' : 'Save Connection'}
                    </>
                  )}
                </button>

                <button
                  onClick={handleTestConnection}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-white/40 text-sm hover:bg-white/5 hover:text-white/60 transition-all disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Test Connection
                </button>

                <button
                  onClick={() => { setShowForm(false); setError(null); }}
                  className="px-4 py-2 rounded-lg text-white/30 text-sm hover:text-white/50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
