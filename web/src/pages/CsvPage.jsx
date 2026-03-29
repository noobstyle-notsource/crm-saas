import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Download, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../lib/api.js';

export default function CsvPage() {
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState(null);
  const [exporting, setExporting] = useState(false);
  const fileRef = useRef();

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportMsg(null);

    const form = new FormData();
    form.append('file', file);

    try {
      await api.post('/csv/import', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setImportMsg({ success: true, text: 'Import эхэллээ! Арын фоноор боловсруулагдаж байна.' });
    } catch (err) {
      setImportMsg({ success: false, text: err.response?.data?.error || 'Import амжилтгүй болсон.' });
    } finally {
      setImporting(false);
      fileRef.current.value = '';
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/csv/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `contacts_${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export амжилтгүй: ' + (err.message || 'Unknown error'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">CSV Import / Export</h1>
        <p className="text-slate-400 text-sm mt-1">10,000+ мөр дэмждэг stream processing</p>
      </div>

      {/* Import */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <Upload size={22} className="text-blue-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Contacts Import</h2>
            <p className="text-slate-500 text-xs">CSV файл оруулах (name, phone, email, company, status)</p>
          </div>
        </div>

        <label className="block border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-xl p-8 text-center cursor-pointer transition-colors group">
          <FileSpreadsheet size={36} className="text-slate-600 group-hover:text-emerald-400 mx-auto mb-3 transition-colors" />
          <p className="text-slate-300 font-medium">CSV файл сонгох</p>
          <p className="text-slate-600 text-xs mt-1">хэмжээ хязгааргүй — stream боловсруулалт</p>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleImport} />
        </label>

        {importing && <p className="text-center text-emerald-400 text-sm mt-4 animate-pulse">Дамжуулж байна...</p>}

        {importMsg && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 flex items-center gap-3 p-4 rounded-xl border ${importMsg.success ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-red-500/10 border-red-500/20 text-red-300'}`}
          >
            {importMsg.success ? <CheckCircle size={18}/> : <AlertCircle size={18}/>}
            <span className="text-sm">{importMsg.text}</span>
          </motion.div>
        )}

        <div className="mt-5 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-400 font-mono mb-1.5">CSV header format:</p>
          <p className="text-xs text-emerald-400 font-mono">name,phone,email,company,status</p>
          <p className="text-xs text-slate-500 font-mono">Бат-Эрдэнэ,99001122,bat@example.mn,ABC Corp,Active</p>
        </div>
      </motion.div>

      {/* Export */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
            <Download size={22} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Contacts Export</h2>
            <p className="text-slate-500 text-xs">Бүх харилцагчийг CSV хэлбэрт татах</p>
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full flex items-center justify-center gap-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Download size={20} />
          {exporting ? 'Бэлдэж байна...' : 'CSV татах'}
        </button>
        <p className="text-slate-600 text-xs text-center mt-3">Cursor-based pagination — санах ой хэрэглэхгүйгээр stream татна</p>
      </motion.div>
    </div>
  );
}
