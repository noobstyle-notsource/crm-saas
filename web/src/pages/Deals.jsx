import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Bell, X, DollarSign } from 'lucide-react';
import api from '../lib/api.js';

const STAGES = ['Prospect', 'Qualified', 'Proposal', 'Won', 'Lost'];

const STAGE_CONFIG = {
  Prospect:  { color: 'border-blue-500/40',    badge: 'bg-blue-500/10 text-blue-300',    header: 'bg-blue-500/10' },
  Qualified: { color: 'border-violet-500/40',  badge: 'bg-violet-500/10 text-violet-300', header: 'bg-violet-500/10' },
  Proposal:  { color: 'border-amber-500/40',   badge: 'bg-amber-500/10 text-amber-300',   header: 'bg-amber-500/10' },
  Won:       { color: 'border-emerald-500/40', badge: 'bg-emerald-500/10 text-emerald-300', header: 'bg-emerald-500/10' },
  Lost:      { color: 'border-red-500/40',     badge: 'bg-red-500/10 text-red-300',        header: 'bg-red-500/10' },
};

function DealCard({ deal, onStageChange }) {
  const [dragging, setDragging] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      draggable
      onDragStart={e => { e.dataTransfer.setData('dealId', deal.id); setDragging(true); }}
      onDragEnd={() => setDragging(false)}
      className={`glass p-4 cursor-grab active:cursor-grabbing transition-opacity ${dragging ? 'opacity-40' : ''}`}
    >
      <p className="text-white text-sm font-medium mb-1 truncate">{deal.title}</p>
      <p className="text-slate-500 text-xs mb-3 truncate">{deal.contact?.name} · {deal.contact?.company}</p>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-emerald-400 text-sm font-semibold">
          <DollarSign size={13} />{deal.value.toLocaleString()}
        </span>
        {deal.expectedCloseDate && (
          <span className="text-xs text-slate-500">{new Date(deal.expectedCloseDate).toLocaleDateString()}</span>
        )}
      </div>
    </motion.div>
  );
}

function KanbanColumn({ stage, deals, onDrop, onAddClick }) {
  const cfg = STAGE_CONFIG[stage];
  const [over, setOver] = useState(false);

  return (
    <div
      className={`flex flex-col min-w-[260px] w-[260px] rounded-2xl border ${cfg.color} transition-colors ${over ? 'bg-slate-800/30' : 'bg-slate-900/20'}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData('dealId'); if (id) onDrop(id, stage); }}
    >
      <div className={`flex items-center justify-between px-4 py-3 ${cfg.header} rounded-t-2xl`}>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.badge}`}>{stage}</span>
          <span className="text-slate-500 text-xs">{deals.length}</span>
        </div>
        <button onClick={() => onAddClick(stage)} className="text-slate-500 hover:text-white transition-colors">
          <Plus size={16} />
        </button>
      </div>
      <div className="flex flex-col gap-3 p-3 flex-1 overflow-y-auto max-h-[calc(100vh-260px)]">
        {deals.map(d => <DealCard key={d.id} deal={d} />)}
        {deals.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-slate-700 text-xs py-8">Хоосон</div>
        )}
      </div>
    </div>
  );
}

function NewDealModal({ initialStage, contacts, onClose, onSave }) {
  const [form, setForm] = useState({ title: '', value: '', stage: initialStage, contactId: contacts[0]?.id || '', expectedCloseDate: '' });
  const [loading, setLoading] = useState(false);

  // No contacts yet — show guidance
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
          <p className="text-slate-400 text-sm mb-6">Deal нэмэхийн тулд эхлээд харилцагч нэмнэ үү.</p>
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
    setLoading(true);
    try {
      await api.post('/deals', form);
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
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
          <h2 className="text-lg font-semibold text-white">Шинэ Deal</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Гарчиг *</label>
            <input required value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50" placeholder="Deal гарчиг" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Дүн ($)</label>
              <input type="number" value={form.value} onChange={e => setForm(f => ({...f, value: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50" placeholder="0" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Stage</label>
              <select value={form.stage} onChange={e => setForm(f => ({...f, stage: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Харилцагч</label>
            <select value={form.contactId} onChange={e => setForm(f => ({...f, contactId: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50">
              {contacts.map(c => <option key={c.id} value={c.id}>{c.name} {c.company ? `· ${c.company}` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Хаагдах огноо</label>
            <input type="date" value={form.expectedCloseDate} onChange={e => setForm(f => ({...f, expectedCloseDate: e.target.value}))} className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors">
            {loading ? 'Хадгалж байна...' : 'Нэмэх'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function Deals() {
  const [kanban, setKanban] = useState({});
  const [contacts, setContacts] = useState([]);
  const [addStage, setAddStage] = useState(null);

  const load = async () => {
    const [d, c] = await Promise.all([
      api.get('/deals').then(r => r.data.kanban),
      api.get('/contacts').then(r => r.data.contacts),
    ]);
    setKanban(d || {});
    setContacts(c || []);
  };

  useEffect(() => { load(); }, []);

  const handleDrop = async (dealId, newStage) => {
    try {
      await api.patch(`/deals/${dealId}/stage`, { stage: newStage });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Deal Pipeline</h1>
          <p className="text-slate-400 text-sm mt-1">Карт чирж stage өөрчлөх</p>
        </div>
        <button onClick={() => setAddStage('Prospect')} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-lg shadow-emerald-500/20">
          <Plus size={18} /> Deal нэмэх
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map(stage => (
          <KanbanColumn
            key={stage}
            stage={stage}
            deals={kanban[stage] || []}
            onDrop={handleDrop}
            onAddClick={setAddStage}
          />
        ))}
      </div>

      {addStage && (
        <NewDealModal
          initialStage={addStage}
          contacts={contacts}
          onClose={() => setAddStage(null)}
          onSave={() => { setAddStage(null); load(); }}
        />
      )}
    </div>
  );
}
