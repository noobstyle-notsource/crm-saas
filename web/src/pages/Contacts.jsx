import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, MoreHorizontal, X, Phone, Mail, Building2, CheckCircle, Filter, Users, UserPlus, Edit, Trash2 } from 'lucide-react';
import api from '../lib/api.js';

const STATUS_STYLE = {
  Active:   'bg-gradient-to-r from-emerald-500/25 to-emerald-600/25 text-emerald-300 border-emerald-500/40 shadow-emerald-500/20',
  Lead:     'bg-gradient-to-r from-blue-500/25 to-blue-600/25 text-blue-300 border-blue-500/40 shadow-blue-500/20',
  Inactive: 'bg-gradient-to-r from-slate-500/25 to-slate-600/25 text-slate-300 border-slate-500/40 shadow-slate-500/20',
};

const STATUS_ICONS = {
  Active: CheckCircle,
  Lead: Users,
  Inactive: X,
};

function ContactModal({ contact, onClose, onSave }) {
  const [form, setForm] = useState(contact || { name: '', phone: '', email: '', company: '', status: 'Active' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Нэр заавал шаардлагатай';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Зөв имэйл оруулна уу';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      if (contact) {
        await api.put(`/contacts/${contact.id}`, form);
      } else {
        await api.post('/contacts', form);
      }
      onSave();
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Error saving contact' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        className="absolute inset-0 bg-slate-950/95 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
        className="glass-card w-full max-w-md relative z-10 p-8 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <UserPlus size={20} className="text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">{contact ? 'Харилцагч засах' : 'Харилцагч нэмэх'}</h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white transition-all duration-200 p-2 rounded-xl hover:bg-slate-800/60 hover:scale-110"
          >
            <X size={20} />
          </button>
        </div>

        {errors.submit && (
          <motion.div 
            className="mb-4 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm shadow-lg shadow-red-500/10"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            {errors.submit}
          </motion.div>
        )}

        <form onSubmit={submit} className="space-y-5">
          {[
            { key: 'name', label: 'Нэр *', icon: CheckCircle, type: 'text' },
            { key: 'phone', label: 'Утас', icon: Phone, type: 'tel' },
            { key: 'email', label: 'Имэйл', icon: Mail, type: 'email' },
            { key: 'company', label: 'Компани', icon: Building2, type: 'text' },
          ].map(({ key, label, icon: Icon, type }) => (
            <motion.div 
              key={key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: key === 'name' ? 0.1 : 0.2 }}
            >
              <label className="text-xs text-slate-400 mb-2 block font-medium">{label}</label>
              <div className="relative group">
                <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
                <input
                  required={key === 'name'}
                  type={type}
                  value={form[key] || ''}
                  onChange={e => {
                    setForm(f => ({ ...f, [key]: e.target.value }));
                    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
                  }}
                  className={`input-field w-full pl-12 pr-4 py-4 ${errors[key] ? 'border-red-500/50 bg-red-500/5' : ''} hover:border-slate-600 transition-all duration-200`}
                  placeholder={label}
                />
                {errors[key] && (
                  <motion.p 
                    className="text-red-400 text-xs mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors[key]}
                  </motion.p>
                )}
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="text-xs text-slate-400 mb-2 block font-medium">Статус</label>
            <div className="relative">
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="input-field w-full appearance-none cursor-pointer hover:border-slate-600 transition-all duration-200 py-4"
              >
                <option value="Active">Active</option>
                <option value="Lead">Lead</option>
                <option value="Inactive">Inactive</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <Filter size={18} className="text-slate-500" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex gap-3 pt-4"
          >
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary hover:scale-105 transition-transform duration-200 py-4"
            >
              Цуцлах
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary hover:scale-105 transition-transform duration-200 py-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <>
                  <motion.div 
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  Хадгалж байна...
                </>
              ) : (
                <>
                  {contact ? 'Засах' : 'Нэмэх'}
                </>
              )}
            </button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  );
}

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | contact object
  const [selectedContacts, setSelectedContacts] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/contacts', { params: { search, status, page, limit: 20 } });
      console.log('Contacts data:', data); // Debug log
      setContacts(data.contacts);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, status, page]);

  const handleDelete = async (id, name) => {
    if (!confirm(`"${name}"-г устгах уу?`)) return;
    try {
      await api.delete(`/contacts/${id}`);
      load();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`${selectedContacts.length} харилцагчийг устгах уу?`)) return;
    // Implementation for bulk delete would go here
    setSelectedContacts([]);
  };

  const toggleContactSelection = (id) => {
    setSelectedContacts(prev => 
      prev.includes(id) 
        ? prev.filter(cid => cid !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Enhanced Header */}
      <motion.div 
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="space-y-3">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Харилцагчид
          </h1>
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-slate-400 font-medium">Нийт</span>
              <span className="text-emerald-400 font-bold text-lg">{total}</span>
              <span className="text-slate-400 font-medium">харилцагч</span>
            </div>
            {selectedContacts.length > 0 && (
              <motion.div 
                className="flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <span className="text-blue-400 font-medium">{selectedContacts.length} сонгогдсон</span>
                <button 
                  onClick={handleBulkDelete}
                  className="text-red-400 hover:text-red-300 transition-colors hover:scale-110"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            )}
          </div>
        </div>
        <motion.button
          onClick={() => setModal('create')}
          className="btn-primary flex items-center gap-3 px-8 py-4 text-lg shadow-2xl hover:shadow-emerald-500/30"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <UserPlus size={20} />
          <span>Харилцагч нэмэх</span>
        </motion.button>
      </motion.div>

      {/* Enhanced Filters */}
      <motion.div 
        className="glass-card p-8 space-y-6 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="relative flex-1 group">
            <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Нэр, имэйл, компаниар хайх..."
              className="input-field w-full pl-14 pr-16 py-4 text-lg hover:border-slate-600 transition-all duration-200"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-all duration-200 hover:scale-110 p-1"
              >
                <X size={18} />
              </button>
            )}
          </div>
          
          <div className="relative group">
            <Filter size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
            <select
              value={status}
              onChange={e => { setStatus(e.target.value); setPage(1); }}
              className="input-field appearance-none pl-14 pr-12 py-4 min-w-[250px] cursor-pointer text-lg hover:border-slate-600 transition-all duration-200"
            >
              <option value="">Бүх статус</option>
              <option value="Active">Active</option>
              <option value="Lead">Lead</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        
        {/* Quick filters */}
        <div className="flex gap-3">
          {['Active', 'Lead', 'Inactive'].map(s => (
            <button
              key={s}
              onClick={() => setStatus(status === s ? '' : s)}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 ${
                status === s
                  ? `bg-gradient-to-r ${STATUS_STYLE[s].split(' ')[0]} text-white border ${STATUS_STYLE[s].split(' ')[2]} shadow-lg`
                  : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800/80 border border-slate-700/30 hover:border-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Enhanced Table */}
      <motion.div 
        className="glass-card overflow-hidden shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50 bg-gradient-to-r from-slate-900/60 to-slate-800/60">
                <th className="px-8 py-6 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedContacts.length === contacts.length && contacts.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedContacts(contacts.map(c => c.id));
                      } else {
                        setSelectedContacts([]);
                      }
                    }}
                    className="rounded-lg border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500/50 w-5 h-5"
                  />
                </th>
                {['Нэр', 'Компани', 'Холбоо барих', 'Статус', ''].map((h, i) => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-24">
                    <div className="flex flex-col items-center gap-6">
                      <motion.div 
                        className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full shadow-lg shadow-emerald-500/30"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      />
                      <p className="text-slate-400 font-semibold text-lg animate-pulse">Ачааллаж байна...</p>
                    </div>
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-24">
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-20 h-20 rounded-full bg-slate-800/40 flex items-center justify-center border border-slate-700/30">
                        <Users size={32} className="text-slate-600" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-slate-400 font-semibold text-xl">Харилцагч олдсонгүй</p>
                        <p className="text-slate-600">Шинэ харилцагч нэмж эхлээрэй</p>
                      </div>
                      <motion.button
                        onClick={() => setModal('create')}
                        className="btn-primary px-8 py-4 text-lg shadow-xl hover:shadow-emerald-500/30"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <UserPlus size={18} className="mr-2" />
                        Эхлэх
                      </motion.button>
                    </div>
                  </td>
                </tr>
              ) : (
                contacts.map((c, i) => {
                  const StatusIcon = STATUS_ICONS[c.status] || CheckCircle;
                  return (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="group hover:bg-slate-800/30 transition-all duration-300 border-b border-slate-700/20"
                    >
                      <td className="px-8 py-6">
                        <input
                          type="checkbox"
                          checked={selectedContacts.includes(c.id)}
                          onChange={() => toggleContactSelection(c.id)}
                          className="rounded-lg border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500/50 w-5 h-5 hover:border-emerald-500/50 transition-colors"
                        />
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${STATUS_STYLE[c.status] || STATUS_STYLE.Inactive} shadow-lg`}>
                            <StatusIcon size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-white text-lg">{c.name}</div>
                            {c.company && (
                              <div className="flex items-center gap-2 text-slate-400">
                                <Building2 size={14} />
                                <span>{c.company}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="space-y-2">
                          {c.phone && (
                            <div className="flex items-center gap-3 text-slate-300">
                              <Phone size={14} className="text-slate-600" />
                              <span className="font-medium">{c.phone}</span>
                            </div>
                          )}
                          {c.email && (
                            <div className="flex items-center gap-3 text-slate-400 text-sm">
                              <Mail size={14} className="text-slate-600" />
                              <span className="truncate max-w-[250px]">{c.email}</span>
                            </div>
                          )}
                          {!c.phone && !c.email && (
                            <span className="text-slate-600 font-medium">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`status-badge ${STATUS_STYLE[c.status] || STATUS_STYLE.Inactive}`}>
                          <StatusIcon size={10} />
                          {c.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                          <button 
                            onClick={() => setModal(c)} 
                            className="flex items-center gap-2 px-4 py-2 text-sm bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all duration-200 border border-slate-700/30 hover:border-slate-600 hover:scale-105"
                          >
                            <Edit size={14} />
                            Засах
                          </button>
                          <button 
                            onClick={() => handleDelete(c.id, c.name)} 
                            className="flex items-center gap-2 px-4 py-2 text-sm bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl transition-all duration-200 border border-red-500/20 hover:border-red-500/30 hover:scale-105"
                          >
                            <Trash2 size={14} />
                            Устгах
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Enhanced Pagination */}
      {total > 0 && (
        <motion.div 
          className="glass-card p-8 shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-sm text-slate-400 font-medium">
              <span className="text-white font-semibold text-lg">{page}</span> / {Math.ceil(total / 20) || 1} хуудас • 
              <span className="text-white font-semibold text-lg ml-2">{total}</span> харилцагч
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setPage(p => Math.max(1, p-1))} 
                disabled={page === 1} 
                className="btn-secondary px-6 py-3 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 transition-transform duration-200"
              >
                ← Өмнөх
              </button>
              
              {/* Page numbers */}
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, Math.ceil(total / 20) || 1) }, (_, i) => {
                  const pageNum = i + 1;
                  const isCurrent = pageNum === page;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-105 ${
                        isCurrent
                          ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                          : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700/30'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button 
                onClick={() => setPage(p => p+1)} 
                disabled={page >= Math.ceil(total/20)} 
                className="btn-secondary px-6 py-3 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 transition-transform duration-200"
              >
                Дараах →
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <ContactModal
            contact={modal === 'create' ? null : modal}
            onClose={() => setModal(null)}
            onSave={() => { setModal(null); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
