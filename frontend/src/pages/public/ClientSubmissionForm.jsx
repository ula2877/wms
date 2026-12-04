import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Cpu, Send, Trash2, Upload, CheckCircle2, AlertCircle, Building2, Package, Wrench, Image as ImageIcon, Phone, Mail, MapPin, User } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import clientSubmissionService from '../../services/clientSubmissionService';

const MAX_PHOTOS = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const initialForm = {
  client_name: '',
  company_name: '',
  phone: '',
  email: '',
  address: '',
  pic_name: '',
  item_name: '',
  brand: '',
  model: '',
  serial_number: '',
  description: '',
  damage_description: '',
  current_condition: '',
  previous_repair_history: '',
  additional_notes: '',
  agreement: false,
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

const TextArea = ({ label, required, error, helperText, className = '', ...props }) => (
  <div className="w-full">
    <FieldLabel required={required}>{label}</FieldLabel>
    <textarea
      className={`block w-full rounded-lg border text-sm transition-colors duration-150 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 px-3.5 py-2.5 ${
        error ? 'border-rose-300 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20' : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
    {!error && helperText && <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>}
  </div>
);

export default function ClientSubmissionForm() {
  const [form, setForm] = useState(initialForm);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
    };
  }, [photos]);

  const progress = useMemo(() => {
    const required = ['client_name', 'phone', 'email', 'address', 'item_name', 'damage_description'];
    const filled = required.filter((k) => String(form[k] || '').trim()).length;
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

  const validate = () => {
    const next = {};
    if (!form.client_name.trim()) next.client_name = 'Nama lengkap wajib diisi.';
    if (!form.phone.trim()) next.phone = 'Nomor telepon / WhatsApp wajib diisi.';
    if (!form.email.trim()) next.email = 'Alamat email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Format email tidak valid.';
    if (!form.address.trim()) next.address = 'Alamat lengkap wajib diisi.';
    if (!form.item_name.trim()) next.item_name = 'Nama barang / mesin wajib diisi.';
    if (!form.damage_description.trim()) next.damage_description = 'Deskripsi kerusakan wajib diisi.';
    if (!form.agreement) next.agreement = 'Anda harus menyetujui pernyataan ini sebelum mengirim.';
    return next;
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const nextErrors = { ...errors };
    delete nextErrors.photos;
    const currentCount = photos.length;
    const available = Math.max(0, MAX_PHOTOS - currentCount);
    const selected = files.slice(0, available);
    const rejected = [];

    if (files.length > available) {
      rejected.push(`Maksimal ${MAX_PHOTOS} foto.`);
    }

    const accepted = [];
    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        rejected.push(`${file.name}: format harus JPG, JPEG, PNG, atau WEBP.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: ukuran maksimal 5 MB.`);
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
      });
    }

    if (rejected.length) nextErrors.photos = rejected[0];
    setErrors(nextErrors);
    if (accepted.length) setPhotos((prev) => [...prev, ...accepted]);
    e.target.value = '';
  };

  const removePhoto = (id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleReset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.preview));
    setPhotos([]);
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
        if (key === 'agreement') {
          fd.append('agreement', value ? '1' : '0');
        } else {
          fd.append(key, value ?? '');
        }
      });
      photos.forEach((p) => fd.append('photos[]', p.file));

      const data = await clientSubmissionService.submit(fd);
      setResult(data);
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      setPhotos([]);
      setForm(initialForm);
      if (fileInputRef.current) fileInputRef.current.value = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors && typeof data.errors === 'object') {
        const mapped = {};
        Object.entries(data.errors).forEach(([k, v]) => {
          const key = k.replace(/\.\d+$/, '').replace('photos', 'photos');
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
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pengajuan Berhasil Dikirim</h1>
            <p className="text-sm text-slate-600 mt-3 max-w-xl mx-auto">
              Terima kasih. Formulir penerimaan barang / mesin Anda telah kami terima. Tim CV. ELMECH TECHNOLOGY akan memeriksa pengajuan ini dan menghubungi Anda untuk tindak lanjut.
            </p>
            <div className="mt-6 inline-flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl px-6 py-4">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Nomor Referensi</span>
              <span className="text-lg sm:text-xl font-mono font-bold text-blue-700 mt-1">{result.reference_number}</span>
            </div>
            <p className="text-xs text-slate-500 mt-6">
              Simpan nomor referensi ini untuk komunikasi dengan tim kami. Anda tidak perlu membuat akun untuk mengirim pengajuan ini.
            </p>
            <div className="mt-8">
              <Button variant="accent" onClick={() => setResult(null)}>Kirim Pengajuan Lain</Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-md shadow-blue-900/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-bold tracking-wider uppercase">CV. ELMECH TECHNOLOGY</p>
              <p className="text-[11px] text-slate-400 font-mono">Workflow Management System • Formulir Publik</p>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 sm:text-right">
            <p>Butuh bantuan? Hubungi tim administrasi ELMECH.</p>
            <p className="text-slate-500">Pengajuan ini tidak memerlukan login.</p>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-b from-slate-900 to-slate-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-300 bg-blue-500/10 border border-blue-400/20 rounded-full px-3 py-1">
            Penerimaan Barang / Mesin
          </p>
          <h1 className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight max-w-3xl">
            Formulir Penerimaan Barang / Mesin untuk Perbaikan
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Silakan lengkapi formulir berikut untuk mengajukan pemeriksaan dan perbaikan barang atau mesin Anda. Pastikan informasi yang diberikan sudah benar agar tim kami dapat melakukan tindak lanjut.
          </p>
          <div className="mt-6 max-w-md">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span>Kelengkapan field wajib</span>
              <span className="font-mono text-slate-300">{progress}%</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          {submitError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <Section icon={User} title="A. Data Diri Client" subtitle="Informasi kontak untuk tindak lanjut oleh tim ELMECH.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Nama Lengkap" name="client_name" value={form.client_name} onChange={(e) => setField('client_name', e.target.value)} error={errors.client_name} required placeholder="Nama client / penanggung jawab" leftIcon={<User className="w-4 h-4" />} />
              <Input label="Nama Perusahaan" name="company_name" value={form.company_name} onChange={(e) => setField('company_name', e.target.value)} error={errors.company_name} placeholder="Opsional" leftIcon={<Building2 className="w-4 h-4" />} />
              <Input label="Nomor Telepon / WhatsApp" name="phone" value={form.phone} onChange={(e) => setField('phone', e.target.value)} error={errors.phone} required placeholder="Contoh: 0812xxxxxxx" leftIcon={<Phone className="w-4 h-4" />} />
              <Input label="Alamat Email" name="email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} error={errors.email} required placeholder="nama@email.com" leftIcon={<Mail className="w-4 h-4" />} />
              <Input label="Nama PIC" name="pic_name" value={form.pic_name} onChange={(e) => setField('pic_name', e.target.value)} error={errors.pic_name} placeholder="Opsional, jika berbeda dari client" leftIcon={<User className="w-4 h-4" />} />
              <div className="md:col-span-2">
                <TextArea label="Alamat Lengkap" name="address" value={form.address} onChange={(e) => setField('address', e.target.value)} error={errors.address} required rows={3} placeholder="Alamat perusahaan atau lokasi barang" />
              </div>
            </div>
          </Section>

          <Section icon={Package} title="B. Data Barang / Mesin" subtitle="Isi informasi barang atau mesin yang akan diperiksa / diperbaiki.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Nama Barang / Mesin" name="item_name" value={form.item_name} onChange={(e) => setField('item_name', e.target.value)} error={errors.item_name} required placeholder="Contoh: CNC Milling 3-Axis" />
              <Input label="Nomor Seri / S/N" name="serial_number" value={form.serial_number} onChange={(e) => setField('serial_number', e.target.value)} error={errors.serial_number} placeholder="SN-12345" />
              <Input label="Merek / Brand" name="brand" value={form.brand} onChange={(e) => setField('brand', e.target.value)} error={errors.brand} placeholder="Makino, Siemens, dll" />
              <Input label="Model / Tipe" name="model" value={form.model} onChange={(e) => setField('model', e.target.value)} error={errors.model} placeholder="V33i" />
              <div className="md:col-span-2">
                <TextArea label="Deskripsi & Spesifikasi Singkat" name="description" value={form.description} onChange={(e) => setField('description', e.target.value)} error={errors.description} rows={3} placeholder="Karakteristik atau catatan umum mesin..." />
              </div>
            </div>
          </Section>

          <Section icon={Wrench} title="C. Informasi Kerusakan" subtitle="Jelaskan kondisi barang agar tim kami dapat melakukan pemeriksaan awal.">
            <div className="space-y-4">
              <TextArea label="Keluhan / Deskripsi Kerusakan" name="damage_description" value={form.damage_description} onChange={(e) => setField('damage_description', e.target.value)} error={errors.damage_description} required rows={4} placeholder="Contoh: Mesin mengalami getaran tidak normal saat beroperasi dan mengeluarkan suara yang berbeda dari kondisi biasanya." />
              <TextArea label="Kondisi Barang Saat Ini" name="current_condition" value={form.current_condition} onChange={(e) => setField('current_condition', e.target.value)} error={errors.current_condition} rows={3} placeholder="Contoh: Mesin masih bisa menyala, namun tidak stabil saat beban tinggi." />
              <TextArea label="Riwayat Kerusakan / Perbaikan Sebelumnya" name="previous_repair_history" value={form.previous_repair_history} onChange={(e) => setField('previous_repair_history', e.target.value)} error={errors.previous_repair_history} rows={3} placeholder="Jika pernah diperbaiki sebelumnya, tulis kapan dan apa yang dilakukan." />
              <TextArea label="Keterangan Tambahan" name="additional_notes" value={form.additional_notes} onChange={(e) => setField('additional_notes', e.target.value)} error={errors.additional_notes} rows={3} placeholder="Catatan lain yang perlu diketahui tim ELMECH." />
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                Informasi ini merupakan laporan awal dari Client dan akan diperiksa oleh Admin/teknisi CV. ELMECH TECHNOLOGY. Sistem tidak membuat diagnosis otomatis.
              </div>
            </div>
          </Section>

          <Section icon={ImageIcon} title="D. Foto dan Dokumentasi Barang" subtitle="Unggah foto kondisi barang untuk membantu pemeriksaan awal (opsional).">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs">
                  <Upload className="w-4 h-4" />
                  Pilih Foto
                  <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handlePhotoChange} />
                </label>
                <p className="text-xs text-slate-500">JPG, JPEG, PNG, WEBP. Maks. 5 MB per file. Maks. {MAX_PHOTOS} foto.</p>
              </div>
              {errors.photos && <p className="text-xs text-rose-600 font-medium">{errors.photos}</p>}

              {photos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {photos.map((photo) => (
                    <div key={photo.id} className="group relative rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                      <img src={photo.preview} alt={photo.name} className="w-full h-28 object-cover" />
                      <div className="p-2">
                        <p className="text-[11px] font-medium text-slate-700 truncate" title={photo.name}>{photo.name}</p>
                        <p className="text-[10px] text-slate-400">{(photo.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button type="button" onClick={() => removePhoto(photo.id)} className="absolute top-2 right-2 p-1.5 rounded-md bg-white/90 text-rose-600 border border-rose-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" title="Hapus foto">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500">
                  Belum ada foto dipilih.
                </div>
              )}
            </div>
          </Section>

          <Section icon={Send} title="E. Kirim Pengajuan" subtitle="Periksa kembali data sebelum mengirim.">
            <div className="space-y-4">
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
                <input type="checkbox" name="agreement" checked={form.agreement} onChange={(e) => setField('agreement', e.target.checked)} className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-700">
                  Saya menyatakan bahwa informasi yang saya berikan sudah benar dan dapat digunakan oleh tim CV. ELMECH TECHNOLOGY untuk keperluan pemeriksaan awal. <span className="text-rose-500">*</span>
                </span>
              </label>
              {errors.agreement && <p className="text-xs text-rose-600 font-medium">{errors.agreement}</p>}

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleReset} disabled={isSubmitting}>
                  Reset Form
                </Button>
                <Button type="submit" variant="accent" isLoading={isSubmitting} leftIcon={<Send className="w-4 h-4" />}>
                  Kirim Formulir
                </Button>
              </div>
              <p className="text-[11px] text-slate-500">
                Dengan mengirim formulir ini, data akan diteruskan ke Admin WMS untuk diverifikasi. Anda tidak akan diminta membuat akun atau password.
              </p>
            </div>
          </Section>
        </form>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 text-[11px] text-slate-500 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CV. ELMECH TECHNOLOGY — Workflow Management System</span>
          <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Formulir publik penerimaan barang</span>
        </div>
      </footer>
    </div>
  );
}
