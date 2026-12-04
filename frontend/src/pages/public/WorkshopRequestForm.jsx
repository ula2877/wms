import React, { useMemo, useRef, useState } from 'react';
import {
  Cpu,
  Send,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  Wrench,
  FileText,
  Paperclip,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import workshopRequestService from '../../services/workshopRequestService';

const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const AREA_OPTIONS = [
  'Quarry',
  'Crusher',
  'RMK Nar 1',
  'RMK Nar 2',
  'FM Nar 1',
  'FM Nar 2',
  'Bag Plant',
  'AFR',
  'Hydraulic & Pneumatic',
  'Civil',
  'Utility Workshop',
];

const DIVISION_OPTIONS = ['Mechanical', 'Electrical'];

const STATUS_OPTIONS = ['Urgent', 'To Be Plant', 'Spare'];

const JOB_AREA_OPTIONS = ['Machining', 'Assembly', 'Welding'];

const initialForm = {
  nama: '',
  area: '',
  divisi: '',
  hac: '',
  no_notifikasi: '',
  issue: '',
  status: '',
  to_be_planned: '',
  job_area_workshop: [],
  remark: '',
};

const Section = ({ icon: Icon, title, subtitle, children }) => (
  <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
    <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/60">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-600/20">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
    </div>
    <div className="p-5 sm:p-6">{children}</div>
  </section>
);

const FieldLabel = ({ children, required }) => (
  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
    {children}
    {required && <span className="text-rose-500 ml-1">*</span>}
  </label>
);

const SelectField = ({ label, required, error, options, placeholder = '-- Pilih --', ...props }) => (
  <div className="w-full">
    <FieldLabel required={required}>{label}</FieldLabel>
    <select
      className={`block w-full rounded-lg border text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 px-3.5 py-2.5 ${
        error
          ? 'border-rose-300 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
      }`}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
    {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
  </div>
);

const TextArea = ({ label, required, error, helperText, className = '', ...props }) => (
  <div className="w-full">
    <FieldLabel required={required}>{label}</FieldLabel>
    <textarea
      className={`block w-full rounded-lg border text-sm transition-colors duration-150 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 px-3.5 py-2.5 ${
        error
          ? 'border-rose-300 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
    {!error && helperText && <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>}
  </div>
);

export default function WorkshopRequestForm() {
  const [form, setForm] = useState(initialForm);
  const [documents, setDocuments] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const progress = useMemo(() => {
    const required = [
      'nama',
      'area',
      'divisi',
      'hac',
      'no_notifikasi',
      'issue',
      'status',
      'to_be_planned',
      'job_area_workshop',
    ];
    const filled = required.filter((k) => {
      const val = form[k];
      return Array.isArray(val) ? val.length > 0 : Boolean(String(val || '').trim());
    }).length;
    return Math.round((filled / required.length) * 100);
  }, [form]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const toggleJobArea = (option) => {
    setForm((prev) => {
      const exists = prev.job_area_workshop.includes(option);
      const next = exists
        ? prev.job_area_workshop.filter((item) => item !== option)
        : [...prev.job_area_workshop, option];
      return { ...prev, job_area_workshop: next };
    });
    setErrors((prev) => {
      if (!prev.job_area_workshop) return prev;
      const next = { ...prev };
      delete next.job_area_workshop;
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (!form.nama.trim()) next.nama = 'Nama wajib diisi.';
    if (!form.area) next.area = 'Area wajib dipilih.';
    if (!form.divisi) next.divisi = 'Divisi wajib dipilih.';
    if (!form.hac.trim()) next.hac = 'HAC wajib diisi.';
    if (!form.no_notifikasi.trim()) next.no_notifikasi = 'No Notifikasi wajib diisi.';
    if (!form.issue.trim()) next.issue = 'Issue wajib diisi.';
    if (!form.status) next.status = 'Status wajib dipilih.';
    if (!form.to_be_planned) next.to_be_planned = 'Tanggal To Be Planned wajib diisi.';
    if (!form.job_area_workshop.length) next.job_area_workshop = 'Job Area Workshop wajib dipilih minimal 1.';
    return next;
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const nextErrors = { ...errors };
    delete nextErrors.documents;

    const available = Math.max(0, MAX_FILES - documents.length);
    const selected = files.slice(0, available);
    const rejected = [];

    if (files.length > available) {
      rejected.push(`Maksimal ${MAX_FILES} dokumen pendukung.`);
    }

    const accepted = [];
    for (const file of selected) {
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: ukuran maksimal 10 MB.`);
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        size: file.size,
      });
    }

    if (rejected.length) nextErrors.documents = rejected[0];
    setErrors(nextErrors);
    if (accepted.length) setDocuments((prev) => [...prev, ...accepted]);
    e.target.value = '';
  };

  const removeDocument = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleReset = () => {
    setDocuments([]);
    setForm(initialForm);
    setErrors({});
    setSubmitError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      const el = document.querySelector(`[name="${firstKey}"]`);
      if (el?.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((item) => fd.append(`${key}[]`, item));
        } else {
          fd.append(key, value ?? '');
        }
      });
      documents.forEach((d) => fd.append('documents[]', d.file));

      const data = await workshopRequestService.submit(fd);
      setResult(data);
      setDocuments([]);
      setForm(initialForm);
      if (fileInputRef.current) fileInputRef.current.value = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors && typeof data.errors === 'object') {
        const mapped = {};
        Object.entries(data.errors).forEach(([k, v]) => {
          const key = k.replace(/\.\d+$/, '');
          mapped[key] = Array.isArray(v) ? v[0] : String(v);
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      setSubmitError(data?.message || err?.message || 'Gagal mengirim formulir. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-slate-100">
        <header className="bg-slate-900 text-white border-b border-slate-800">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wider uppercase">CV. ELMECH TECHNOLOGY</p>
              <p className="text-[11px] text-slate-400 font-mono">Workflow Management System</p>
            </div>
          </div>
        </header>
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Permintaan Berhasil Dikirim</h1>
            <p className="text-sm text-slate-600 mt-3 max-w-xl mx-auto">
              Terima kasih. Data permintaan pekerjaan workshop Anda telah berhasil disimpan ke dalam sistem.
            </p>
            <div className="mt-6 inline-flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl px-6 py-4">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Nomor Referensi</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-blue-700 mt-1 select-all">
                {result.reference_number}
              </span>
            </div>
            <div className="mt-8 flex justify-center">
              <Button variant="primary" onClick={() => setResult(null)}>
                Kirim Permintaan Baru
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/30 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wider uppercase">CV. ELMECH TECHNOLOGY</p>
              <p className="text-[11px] text-slate-400 font-mono">Form Permintaan Pekerjaan Workshop</p>
            </div>
          </div>
          <div className="w-full sm:w-52">
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1.5">
              <span>Kelengkapan wajib</span>
              <span className="font-mono font-semibold">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Formulir Permintaan Pekerjaan Workshop
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Lengkapi data permintaan pekerjaan di bawah ini. Field bertanda <span className="text-rose-500 font-semibold">*</span> wajib diisi.
          </p>
        </div>

        {submitError && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 flex items-start gap-3 text-rose-800">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
            <div className="text-sm">{submitError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <Section
            icon={ClipboardList}
            title="Informasi Pemohon & Area"
            subtitle="Data pelapor, lokasi area, divisi, serta nomor HAC dan notifikasi"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <Input
                name="nama"
                label="Nama"
                required
                placeholder="Masukkan nama lengkap"
                value={form.nama}
                onChange={(e) => setField('nama', e.target.value)}
                error={errors.nama}
              />

              <SelectField
                name="area"
                label="Area"
                required
                placeholder="-- Pilih Area --"
                options={AREA_OPTIONS}
                value={form.area}
                onChange={(e) => setField('area', e.target.value)}
                error={errors.area}
              />

              <SelectField
                name="divisi"
                label="Divisi"
                required
                placeholder="-- Pilih Divisi --"
                options={DIVISION_OPTIONS}
                value={form.divisi}
                onChange={(e) => setField('divisi', e.target.value)}
                error={errors.divisi}
              />

              <Input
                name="hac"
                label="HAC"
                required
                placeholder="Masukkan kode / nama HAC"
                value={form.hac}
                onChange={(e) => setField('hac', e.target.value)}
                error={errors.hac}
              />

              <div className="sm:col-span-2">
                <Input
                  name="no_notifikasi"
                  label="No Notifikasi"
                  required
                  placeholder="Masukkan nomor notifikasi"
                  value={form.no_notifikasi}
                  onChange={(e) => setField('no_notifikasi', e.target.value)}
                  error={errors.no_notifikasi}
                />
              </div>
            </div>
          </Section>

          <Section
            icon={Wrench}
            title="Detail Pekerjaan & Jadwal"
            subtitle="Uraian issue, status prioritas, jadwal rencana, dan job area workshop"
          >
            <div className="space-y-5">
              <TextArea
                name="issue"
                label="Issue"
                required
                rows={4}
                placeholder="Jelaskan detail issue atau pekerjaan yang dibutuhkan..."
                value={form.issue}
                onChange={(e) => setField('issue', e.target.value)}
                error={errors.issue}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <SelectField
                  name="status"
                  label="Status"
                  required
                  placeholder="-- Pilih Status --"
                  options={STATUS_OPTIONS}
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                  error={errors.status}
                />

                <Input
                  name="to_be_planned"
                  type="date"
                  label="To Be Planned"
                  required
                  value={form.to_be_planned}
                  onChange={(e) => setField('to_be_planned', e.target.value)}
                  error={errors.to_be_planned}
                />
              </div>

              <div>
                <FieldLabel required>Job Area Workshop (Bisa pilih lebih dari satu)</FieldLabel>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1.5">
                  {JOB_AREA_OPTIONS.map((option) => {
                    const checked = form.job_area_workshop.includes(option);
                    return (
                      <label
                        key={option}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all ${
                          checked
                            ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/20'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="job_area_workshop"
                          value={option}
                          checked={checked}
                          onChange={() => toggleJobArea(option)}
                          className="h-4 w-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium">{option}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.job_area_workshop && (
                  <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.job_area_workshop}</p>
                )}
              </div>
            </div>
          </Section>

          <Section
            icon={FileText}
            title="Remark & Dokumen Pendukung"
            subtitle="Catatan tambahan dan lampiran dokumen pendukung (opsional)"
          >
            <div className="space-y-5">
              <TextArea
                name="remark"
                label="Remark"
                rows={3}
                placeholder="Catatan tambahan (opsional)..."
                value={form.remark}
                onChange={(e) => setField('remark', e.target.value)}
                error={errors.remark}
              />

              <div>
                <FieldLabel>Dokumen Pendukung (Opsional)</FieldLabel>
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-5 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    id="workshop-documents-input"
                  />
                  <label
                    htmlFor="workshop-documents-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
                  >
                    <Upload className="w-4 h-4 text-blue-600" />
                    Pilih Dokumen Pendukung
                  </label>
                  <p className="text-xs text-slate-500 mt-2">
                    Maksimal {MAX_FILES} file, ukuran maksimal 10 MB per file (mendukung semua format dokumen/gambar).
                  </p>
                </div>
                {errors.documents && (
                  <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.documents}</p>
                )}

                {documents.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="truncate font-medium text-slate-800">{doc.name}</span>
                          <span className="text-xs text-slate-400 shrink-0">
                            ({(doc.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(doc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Hapus dokumen"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Section>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={handleReset} disabled={isSubmitting}>
              Reset Form
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2">
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Mengirim...' : 'Kirim Permintaan'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
