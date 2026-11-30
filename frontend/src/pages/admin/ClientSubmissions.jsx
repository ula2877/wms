import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inbox, RefreshCw, Search, Eye, FileText, Phone, Mail, Building2, Package, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import clientSubmissionService from '../../services/clientSubmissionService';
import { formatDate } from '../../utils/constants';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Tunggu' },
  { value: 'accepted', label: 'Diterima' },
  { value: 'rejected', label: 'Ditolak' },
];

const statusBadge = (status) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    // legacy statuses (kompatibilitas data lama)
    reviewed: 'bg-blue-50 text-blue-700 border-blue-200',
    in_progress: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  const labelMap = {
    pending: 'Tunggu',
    accepted: 'Diterima',
    rejected: 'Ditolak',
    reviewed: 'Direview (lama)',
    in_progress: 'Diproses (lama)',
    converted: 'Dibuatkan Job (lama)',
  };
  const label = labelMap[status] || STATUS_OPTIONS.find((s) => s.value === status)?.label || status;
  return <span className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${map[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>{label}</span>;
};

export default function ClientSubmissions() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [statusValue, setStatusValue] = useState('pending');
  const [actionError, setActionError] = useState('');

  const fetchSubmissions = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await clientSubmissionService.getSubmissions();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat pengajuan client.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchSubmissions(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return submissions.filter((s) => {
      const matchStatus = statusFilter === 'all' || s.submission_status === statusFilter;
      const matchSearch = !q || [s.reference_number, s.client_name, s.company_name, s.phone, s.email, s.item_name, s.brand, s.model, s.serial_number]
        .filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
      return matchStatus && matchSearch;
    });
  }, [submissions, search, statusFilter]);

  const openDetail = (row) => {
    setSelected(row);
    setAdminNotes(row.admin_notes || '');
    setStatusValue(row.submission_status || 'pending');
    setActionError('');
    setIsDetailOpen(true);
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setIsUpdating(true);
    setActionError('');
    try {
      const res = await clientSubmissionService.updateSubmission(selected.id, {
        submission_status: statusValue,
        admin_notes: adminNotes,
      });
      const updated = res.submission || res;
      setSubmissions((prev) => prev.map((s) => (s.id === selected.id ? { ...s, ...updated } : s)));
      setSelected((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Gagal memperbarui pengajuan.');
    } finally {
      setIsUpdating(false);
    }
  };

  const isRejected = selected?.submission_status === 'rejected';
  const canCreateJob = selected?.submission_status === 'accepted' && !selected?.converted_job_id;

  const handleCreateJob = () => {
    if (!selected) return;
    navigate('/admin/jobs/create', { state: { clientSubmission: selected } });
  };

  const columns = [
    {
      header: 'Referensi & Tanggal',
      key: 'reference_number',
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-bold text-slate-900">{row.reference_number}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{formatDate(row.created_at, { includeTime: true })}</div>
        </div>
      ),
    },
    {
      header: 'Client',
      key: 'client_name',
      render: (row) => (
        <div>
          <div className="font-medium text-slate-800">{row.client_name}</div>
          <div className="text-[11px] text-slate-500">{row.company_name || '-'} • {row.phone}</div>
        </div>
      ),
    },
    {
      header: 'Barang / Mesin',
      key: 'item_name',
      render: (row) => (
        <div>
          <div className="font-medium text-slate-800">{row.item_name}</div>
          <div className="text-[11px] text-slate-500 font-mono">{[row.brand, row.model].filter(Boolean).join(' / ') || '-'} {row.serial_number ? `• SN: ${row.serial_number}` : ''}</div>
        </div>
      ),
    },
    {
      header: 'Status',
      key: 'submission_status',
      render: (row) => (
        <div className="space-y-1">
          {statusBadge(row.submission_status)}
          {row.converted_job?.job_number && <div className="text-[10px] font-mono text-emerald-700">Job: {row.converted_job.job_number}</div>}
        </div>
      ),
    },
    {
      header: 'Dokumen',
      key: 'documents_count',
      render: (row) => <span className="text-xs text-slate-600">{row.documents_count ?? row.documents?.length ?? 0} file</span>,
    },
    {
      header: 'Aksi',
      key: 'action',
      align: 'right',
      render: (row) => (
        <Button size="xs" variant="outline" onClick={() => openDetail(row)} leftIcon={<Eye className="w-3.5 h-3.5" />}>
          Detail
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Inbox className="w-5 h-5 text-blue-600" /> Pengajuan Penerimaan Barang
          </h1>
          <p className="text-xs text-slate-500 mt-1">Tinjau pengajuan dari formulir publik Client sebelum dibuatkan Job.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchSubmissions} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>Refresh</Button>
      </div>

      {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="w-full sm:w-80">
              <Input placeholder="Cari referensi, client, barang..." value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<Search className="w-4 h-4 text-slate-400" />} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((opt) => (
                <button key={opt.value} type="button" onClick={() => setStatusFilter(opt.value)} className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${statusFilter === opt.value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table columns={columns} data={filtered} isLoading={isLoading} emptyMessage="Belum ada pengajuan penerimaan barang dari client." />
        </CardContent>
      </Card>

      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Detail Pengajuan Client" subtitle={selected?.reference_number || ''} maxWidth="max-w-4xl">
        {selected && (
          <div className="space-y-5">
            {actionError && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{actionError}</div>}

            <div className="flex flex-wrap items-center gap-2 justify-between">
              <div className="flex items-center gap-2">{statusBadge(selected.submission_status)}{selected.converted_job?.job_number && <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">Job: {selected.converted_job.job_number}</span>}</div>
              <div className="text-[11px] text-slate-500">Diajukan: {formatDate(selected.created_at, { includeTime: true })}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2"><Building2 className="w-4 h-4 text-blue-600" /> Data Client</h4>
                <div><span className="text-slate-400 block text-[10px] uppercase">Nama</span><span className="font-semibold text-slate-800">{selected.client_name}</span></div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Perusahaan</span><span className="text-slate-700">{selected.company_name || '-'}</span></div>
                <div><span className="text-slate-400 block text-[10px] uppercase">PIC</span><span className="text-slate-700">{selected.pic_name || '-'}</span></div>
                <div className="flex gap-4 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-slate-600"><Phone className="w-3.5 h-3.5" />{selected.phone}</span>
                  <span className="inline-flex items-center gap-1 text-slate-600"><Mail className="w-3.5 h-3.5" />{selected.email}</span>
                </div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Alamat</span><p className="text-slate-700 whitespace-pre-wrap">{selected.address}</p></div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2"><Package className="w-4 h-4 text-blue-600" /> Data Barang</h4>
                <div><span className="text-slate-400 block text-[10px] uppercase">Nama Barang / Mesin</span><span className="font-semibold text-slate-800">{selected.item_name}</span></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><span className="text-slate-400 block text-[10px] uppercase">Merek / Brand</span><span className="text-slate-700">{selected.brand || '-'}</span></div>
                  <div><span className="text-slate-400 block text-[10px] uppercase">Model / Tipe</span><span className="text-slate-700">{selected.model || '-'}</span></div>
                </div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Nomor Seri / S/N</span><span className="font-mono text-slate-700">{selected.serial_number || '-'}</span></div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Deskripsi &amp; Spesifikasi Singkat</span><p className="text-slate-700 whitespace-pre-wrap">{selected.specifications || '-'}</p></div>
                {selected.item && <div className="pt-1 text-[11px] text-emerald-700">Terhubung ke Data Barang: <span className="font-mono font-semibold">{selected.item.item_code}</span></div>}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Informasi Kerusakan</h4>
              <div><span className="text-slate-400 block text-[10px] uppercase">Deskripsi Kerusakan</span><p className="text-slate-700 whitespace-pre-wrap">{selected.damage_description}</p></div>
              <div><span className="text-slate-400 block text-[10px] uppercase">Kondisi Saat Ini</span><p className="text-slate-700 whitespace-pre-wrap">{selected.current_condition || '-'}</p></div>
              <div><span className="text-slate-400 block text-[10px] uppercase">Riwayat Perbaikan</span><p className="text-slate-700 whitespace-pre-wrap">{selected.previous_repair_history || '-'}</p></div>
              <div><span className="text-slate-400 block text-[10px] uppercase">Catatan Tambahan</span><p className="text-slate-700 whitespace-pre-wrap">{selected.additional_notes || '-'}</p></div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs flex items-center gap-2"><FileText className="w-4 h-4 text-blue-600" /> Dokumentasi ({selected.documents?.length || 0})</h4>
              {selected.documents?.length ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {selected.documents.map((doc) => {
                    const isImage = (doc.file_type || '').startsWith('image/');
                    const url = doc.file_url || doc.url;
                    return (
                      <a key={doc.id} href={url} target="_blank" rel="noreferrer" className="block rounded-lg border border-slate-200 overflow-hidden bg-slate-50 hover:border-blue-300">
                        {isImage ? <img src={url} alt={doc.file_name} className="w-full h-24 object-cover" /> : <div className="h-24 flex items-center justify-center text-slate-400"><FileText className="w-8 h-8" /></div>}
                        <div className="p-2 text-[10px] text-slate-600 truncate" title={doc.file_name}>{doc.file_name}</div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Tidak ada foto/dokumen.</p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Tindak Lanjut Admin</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Status Pengajuan</label>
                  <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)} className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600">
                    {STATUS_OPTIONS.filter((s) => s.value !== 'all').map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Catatan Admin</label>
                  <textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={3} className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600" placeholder="Catatan internal, hasil komunikasi dengan client, dll." />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <Button variant="outline" onClick={handleUpdate} isLoading={isUpdating} leftIcon={<CheckCircle2 className="w-4 h-4" />}>Simpan Status/Catatan</Button>
                <Button
                  variant="accent"
                  onClick={handleCreateJob}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  disabled={!canCreateJob}
                  title={!selected?.submission_status || selected.submission_status !== 'accepted' ? 'Terima pengajuan terlebih dahulu' : selected?.converted_job_id ? 'Job sudah dibuat dari pengajuan ini' : ''}
                >
                  Buat Job dari Pengajuan
                </Button>
              </div>
              <p className="text-[11px] text-slate-500">
                Status: <b>Tunggu</b> / <b>Diterima</b> / <b>Ditolak</b>. Saat status <b>Diterima</b>, data barang otomatis masuk/terhubung ke Data Barang. "Buat Job dari Pengajuan" hanya aktif setelah diterima, dan Job baru dibuat saat form Job disubmit.
                {isRejected ? ' Pengajuan ditolak tidak dapat dibuatkan Job.' : ''}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
