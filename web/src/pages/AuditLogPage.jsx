import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, User, Calendar, ChevronRight, Search } from 'lucide-react';
import api from '../lib/api.js';

const ACTION_CONFIG = {
  CREATE: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Үүсгэсэн' },
  UPDATE: { color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    label: 'Засварласан' },
  DELETE: { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     label: 'Устгасан' },
};

const RESOURCE_LABEL = {
  contact: 'Харилцагч',
  deal:    'Deal',
  reminder:'Сануулга',
};

function DiffViewer({ before, after }) {
  if (!before && !after) return null;
  const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])];
  const changed = keys.filter(k => JSON.stringify(before?.[k]) !== JSON.stringify(after?.[k]) && k !== 'updatedAt');
  if (changed.length === 0) return null;

  return (
    <div className="mt-3 rounded-xl overflow-hidden border border-slate-800">
      {changed.map(k => (
        <div key={k} className="grid grid-cols-3 text-xs border-b border-slate-800/60 last:border-0">
          <div className="px-3 py-2 text-slate-500 font-mono bg-slate-900/40">{k}</div>
          {before && (
            <div className="px-3 py-2 text-red-400/80 bg-red-500/5 font-mono truncate border-r border-slate-800/60">
              {String(before[k] ?? '—')}
            </div>
          )}
          {after && (
            <div className="px-3 py-2 text-emerald-400/80 bg-emerald-500/5 font-mono truncate">
              {String(after[k] ?? '—')}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [resource, setResource] = useState('');
  const [expanded, setExpanded] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page };
      if (resource) params.resource = resource;
      const { data } = await api.get('/audit-logs', { params });
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, resource]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Shield size={28} className="text-violet-400" /> Audit Log
          </h1>
          <p className="text-slate-400 text-sm mt-1">Хэн, хэзээ, юуг өөрчилсөн — бүх бүртгэл</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass p-3 flex flex-col sm:flex-row gap-3 items-center">
        <select
          value={resource}
          onChange={e => { setResource(e.target.value); setPage(1); }}
          className="bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
        >
          <option value="">Бүх төрөл</option>
          <option value="contact">Харилцагч</option>
          <option value="deal">Deal</option>
          <option value="reminder">Сануулга</option>
        </select>
        <p className="text-slate-600 text-xs ml-auto">Хуудас бүрт 50 бүртгэл</p>
      </div>

      {/* Log list */}
      <div className="space-y-2">
        {loading ? (
          <div className="glass p-12 text-center text-slate-500 animate-pulse">Ачааллаж байна...</div>
        ) : logs.length === 0 ? (
          <div className="glass p-12 text-center">
            <Shield size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Бүртгэл байхгүй байна</p>
          </div>
        ) : logs.map((log, i) => {
          const action = ACTION_CONFIG[log.action] || ACTION_CONFIG.UPDATE;
          const isExpanded = expanded === log.id;
          const hasDiff = log.before || log.after;
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              className="glass overflow-hidden"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : log.id)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-slate-800/20 transition-colors"
              >
                {/* Action badge */}
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${action.bg} ${action.color} ${action.border}`}>
                  {action.label}
                </span>

                {/* Resource */}
                <div className="flex-1 min-w-0">
                  <span className="text-white text-sm font-medium">
                    {RESOURCE_LABEL[log.resource] || log.resource}
                  </span>
                  <span className="text-slate-600 text-xs ml-2 font-mono">{log.resourceId.slice(0, 8)}…</span>
                </div>

                {/* User */}
                <div className="hidden sm:flex items-center gap-1.5 text-slate-400 text-xs shrink-0">
                  <User size={12} />
                  <span>{log.user?.name || log.user?.email || 'System'}</span>
                </div>

                {/* Date */}
                <div className="hidden md:flex items-center gap-1.5 text-slate-500 text-xs shrink-0">
                  <Calendar size={12} />
                  <span>{new Date(log.createdAt).toLocaleString('mn-MN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {hasDiff && (
                  <ChevronRight
                    size={16}
                    className={`text-slate-600 shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  />
                )}
              </button>

              {/* Diff viewer */}
              {isExpanded && hasDiff && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="px-4 pb-4"
                >
                  <div className="flex gap-6 text-xs text-slate-500 mb-2">
                    <span className="text-red-400/70 font-medium">← Өмнөх утга</span>
                    <span className="text-emerald-400/70 font-medium">Шинэ утга →</span>
                  </div>
                  <DiffViewer before={log.before} after={log.after} />
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 text-sm bg-slate-800/60 text-slate-300 hover:bg-slate-700 rounded-xl disabled:opacity-30 transition-colors"
        >
          ← Өмнөх
        </button>
        <span className="px-4 py-2 text-sm text-slate-400">Хуудас {page}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={logs.length < 50}
          className="px-4 py-2 text-sm bg-slate-800/60 text-slate-300 hover:bg-slate-700 rounded-xl disabled:opacity-30 transition-colors"
        >
          Дараах →
        </button>
      </div>
    </div>
  );
}
