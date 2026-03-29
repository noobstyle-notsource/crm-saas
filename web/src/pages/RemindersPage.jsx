import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, X, CheckCircle, Clock, Contact, AlertCircle } from 'lucide-react';
import api from '../lib/api.js';

const STATUS_CONFIG = {
  pending: {
    label: 'Хүлээгдэж буй',
    badge: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    icon: Clock,
  },
  sent: {
    label: 'Илгээгдсэн',
    badge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    icon: CheckCircle,
  },
};

function NewReminderModal({ contacts, onClose, onSave }) {
  const [form, setForm] = useState({
    contactId: contacts[0]?.id || '',
    message: '',
    dueDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (contacts.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass w-full max-w-sm relative z-10 p-8 text-center"
          onClick={e => e.stopPropagation()}
        >
          <div className="text-4xl mb-4">👤</div>
          <h2 className="text-lg font-semibold text-white mb-2">Харилцагч байхгүй байна</h2>
          <p className="text-slate-400 text-sm mb-6">Сануулга тохируулахын тулд эхлээд харилцагч нэмнэ үү.</p>
          <a href="/contacts" className="block bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl transition-colors">
            Contacts руу очих →
          </a>
          <button onClick={onClose} className="mt-3 text-slate-500 hover:text-slate-300 text-sm transition-colors">Хаах</button>
        </motion.div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.dueDate) { setError('Огноо оруулна уу'); return; }
    if (!form.message.trim()) { setError('Мессеж оруулна уу'); return; }
    setLoading(true);
    try {
      await api.post('/deals/reminders', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass w-full max-w-md relative z-10 p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Bell size={18} className="text-amber-400" /> Сануулга тохируулах
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Харилцагч</label>
            <select
              value={form.contactId}
              onChange={e => setForm(f => ({ ...f, contactId: e.target.value }))}
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
            >
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.name}{c.company ? ` · ${c.company}` : ''}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Огноо & цаг *</label>
            <input
              required
              type="datetime-local"
              value={form.dueDate}
              onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Сануулгын мессеж *</label>
            <textarea
              required
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              rows={3}
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 resize-none"
              placeholder="Жишээ: Гэрээний талаар ярилцах"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm p-3 bg-red-500/10 rounded-xl border border-red-500/20">
              <AlertCircle size={16} />{error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {loading ? 'Тохируулж байна...' : '⏰ Сануулга тохируулах'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState('all'); // all | pending | sent

  const load = async () => {
    setLoading(true);
    try {
      const [rem, con] = await Promise.all([
        api.get('/deals/reminders').then(r => r.data),
        api.get('/contacts').then(r => r.data.contacts || []),
      ]);
      setReminders(rem);
      setContacts(con);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? reminders : reminders.filter(r => r.status === filter);
  const pendingCount = reminders.filter(r => r.status === 'pending').length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            Reminders
            {pendingCount > 0 && (
              <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {pendingCount} хүлээгдэж буй
              </span>
            )}
          </h1>
          <p className="text-slate-400 text-sm mt-1">Email сануулга — тохируулсан огноонд автомат илгээгдэнэ</p>
        </div>
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-lg shadow-amber-500/20"
        >
          <Plus size={18} /> Сануулга нэмэх
        </button>
      </div>

      {/* Filter tabs */}
      <div className="glass p-1.5 flex gap-1 w-fit">
        {[
          { key: 'all', label: `Бүгд (${reminders.length})` },
          { key: 'pending', label: `Хүлээгдэж буй (${reminders.filter(r=>r.status==='pending').length})` },
          { key: 'sent', label: `Илгээгдсэн (${reminders.filter(r=>r.status==='sent').length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === key
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Reminders list */}
      <div className="space-y-3">
        {loading ? (
          <div className="glass p-12 text-center text-slate-500 animate-pulse">Ачааллаж байна...</div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass p-12 text-center"
          >
            <Bell size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Сануулга байхгүй байна</p>
            <button
              onClick={() => setModal(true)}
              className="mt-4 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              + Шинэ сануулга нэмэх
            </button>
          </motion.div>
        ) : filtered.map((reminder, i) => {
          const cfg = STATUS_CONFIG[reminder.status] || STATUS_CONFIG.pending;
          const StatusIcon = cfg.icon;
          const isPast = new Date(reminder.dueDate) < new Date() && reminder.status === 'pending';
          return (
            <motion.div
              key={reminder.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`glass p-5 flex items-start gap-4 ${isPast ? 'border-red-500/20' : ''}`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 ${reminder.status === 'sent' ? 'bg-emerald-500/10' : isPast ? 'bg-red-500/10' : 'bg-amber-500/10'}`}>
                <StatusIcon size={18} className={reminder.status === 'sent' ? 'text-emerald-400' : isPast ? 'text-red-400' : 'text-amber-400'} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div>
                    <p className="text-white font-medium text-sm">{reminder.contact?.name || '—'}</p>
                    <p className="text-slate-400 text-sm mt-0.5 leading-relaxed">{reminder.message}</p>
                  </div>
                  <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`text-xs ${isPast && reminder.status === 'pending' ? 'text-red-400 font-medium' : 'text-slate-500'}`}>
                    {isPast && reminder.status === 'pending' ? '⚠️ ' : '🕐 '}
                    {new Date(reminder.dueDate).toLocaleString('mn-MN', {
                      year: 'numeric', month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                    {isPast && reminder.status === 'pending' && ' — хугацаа хэтэрсэн'}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {modal && (
          <NewReminderModal
            contacts={contacts}
            onClose={() => setModal(false)}
            onSave={() => { setModal(false); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
