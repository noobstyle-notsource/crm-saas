import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, Users, Plus, Bell, X } from 'lucide-react';
import api from '../lib/api.js';

const TYPE_CONFIG = {
  call:    { icon: Phone, color: 'text-blue-400',    bg: 'bg-blue-500/10' },
  email:   { icon: Mail,  color: 'text-violet-400',  bg: 'bg-violet-500/10' },
  meeting: { icon: Users, color: 'text-amber-400',   bg: 'bg-amber-500/10' },
};

function NewActivityModal({ contacts, onClose, onSave }) {
  const [form, setForm] = useState({ contactId: contacts[0]?.id || '', type: 'call', notes: '', date: '' });
  const [loading, setLoading] = useState(false);

  if (contacts.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass w-full max-w-sm relative z-10 p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="text-4xl mb-4">👤</div>
          <h2 className="text-lg font-semibold text-white mb-2">Харилцагч байхгүй байна</h2>
          <p className="text-slate-400 text-sm mb-6">Эхлээд харилцагч нэмнэ үү.</p>
          <a href="/contacts" className="block bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl transition-colors">Contacts руу очих →</a>
          <button onClick={onClose} className="mt-3 text-slate-500 hover:text-slate-300 text-sm">Хаах</button>
        </motion.div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/activities', form);
      onSave();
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
          <h2 className="font-semibold text-white">Үйлдэл нэмэх</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20}/></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Харилцагч</label>
            <select value={form.contactId} onChange={e => setForm(f => ({...f, contactId: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
              {contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Төрөл</label>
              <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
                <option value="call">📞 Дуудлага</option>
                <option value="email">✉️ Имэйл</option>
                <option value="meeting">👥 Уулзалт</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Огноо</label>
              <input type="datetime-local" value={form.date} onChange={e => setForm(f => ({...f, date: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50" />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Тэмдэглэл</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} rows={3} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 resize-none" placeholder="Тэмдэглэл оруулах..." />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors">
            {loading ? 'Хадгалж байна...' : 'Нэмэх'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function ReminderModal({ contacts, onClose, onSave }) {
  const [form, setForm] = useState({ contactId: contacts[0]?.id || '', message: '', dueDate: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/deals/reminders', form);
      onSave();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass w-full max-w-md relative z-10 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-white flex items-center gap-2"><Bell size={18} className="text-amber-400"/> Сануулга тохируулах</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20}/></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Харилцагч</label>
            <select value={form.contactId} onChange={e => setForm(f => ({...f, contactId: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
              {contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Огноо & цаг</label>
            <input required type="datetime-local" value={form.dueDate} onChange={e => setForm(f => ({...f, dueDate: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Мессеж</label>
            <textarea required value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} rows={3} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 resize-none" placeholder="Сануулгын агуулга..." />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors">
            {loading ? 'Тохируулж байна...' : '⏰ Сануулга тохируулах'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function ActivitiesPage() {
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState('');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null); // null | 'activity' | 'reminder'

  useEffect(() => {
    api.get('/contacts').then(r => { setContacts(r.data.contacts || []); });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    api.get(`/activities/${selected}`)
      .then(r => setActivities(r.data))
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Activity Log</h1>
          <p className="text-slate-400 text-sm mt-1">Дуудлага, имэйл, уулзалтын бүртгэл</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setModal('reminder')} className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
            <Bell size={16}/> Сануулга
          </button>
          <button onClick={() => setModal('activity')} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-emerald-500/20">
            <Plus size={16}/> Үйлдэл
          </button>
        </div>
      </div>

      {/* Contact selector */}
      <div className="glass p-4">
        <label className="text-xs text-slate-400 mb-2 block">Харилцагч сонгох</label>
        {contacts.length === 0 ? (
          <div className="flex items-center justify-between p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
            <p className="text-amber-400 text-sm">Харилцагч байхгүй байна. Эхлээд нэмнэ үү.</p>
            <a href="/contacts" className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg transition-colors font-medium shrink-0 ml-3">+ Нэмэх</a>
          </div>
        ) : (
          <select value={selected} onChange={e => setSelected(e.target.value)} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
            <option value="">— Харилцагч сонгоно уу —</option>
            {contacts.map(c => <option key={c.id} value={c.id}>{c.name} {c.company ? `· ${c.company}` : ''}</option>)}
          </select>
        )}
      </div>

      {/* Timeline */}
      {selected && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-slate-500 animate-pulse">Ачааллаж байна...</div>
          ) : activities.length === 0 ? (
            <div className="glass p-8 text-center text-slate-600">Үйлдэл байхгүй байна</div>
          ) : activities.map((act, i) => {
            const cfg = TYPE_CONFIG[act.type] || TYPE_CONFIG.call;
            return (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass p-4 flex items-start gap-4"
              >
                <div className={`p-2.5 rounded-xl ${cfg.bg} shrink-0`}>
                  <cfg.icon size={18} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${cfg.color}`}>{act.type}</span>
                    <span className="text-xs text-slate-600">{new Date(act.date).toLocaleString()}</span>
                  </div>
                  {act.notes && <p className="text-slate-300 text-sm mt-1.5 leading-relaxed">{act.notes}</p>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {modal === 'activity' && <NewActivityModal contacts={contacts} onClose={() => setModal(null)} onSave={() => { setModal(null); if (selected) { api.get(`/activities/${selected}`).then(r => setActivities(r.data)); } }} />}
      {modal === 'reminder' && <ReminderModal contacts={contacts} onClose={() => setModal(null)} onSave={() => { setModal(null); alert('✅ Сануулга тохируулагдлаа! Email хугацаандаа илгээгдэнэ.'); }} />}
    </div>
  );
}
