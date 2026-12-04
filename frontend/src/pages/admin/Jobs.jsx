import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, PlusCircle, ArrowUpRight, RefreshCw, Pencil, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import jobService from '../../services/jobService';
import { JOB_STATUS, JOB_STATUS_LABELS, formatDate } from '../../utils/constants';

export const Jobs = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc'); // desc = terbaru, asc = terlama
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const statusParam = searchParams.get('status');
    const displayedStatuses = [JOB_STATUS.TREATMENT, JOB_STATUS.QC, JOB_STATUS.REWORK, JOB_STATUS.COMPLETED];
    if (statusParam === 'belum_selesai') {
      setStatusFilter('belum_selesai');
    } else if (displayedStatuses.includes(statusParam)) {
      setStatusFilter(statusParam);
    } else if ([JOB_STATUS.RECEIVED, JOB_STATUS.ANALYSIS].includes(statusParam)) {
      setStatusFilter('belum_selesai');
    } else {
      setStatusFilter('all');
    }
    setCurrentPage(1);
  }, [searchParams]);

  const fetchJobs = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await jobService.getJobs();
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar pekerjaan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenDelete = (job) => {
    setJobToDelete(job);
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const handleCloseDelete = () => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
    setJobToDelete(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await jobService.deleteJob(jobToDelete.id);
      setIsDeleteModalOpen(false);
      setJobToDelete(null);
      fetchJobs();
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Gagal menghapus Job.');
    } finally {
      setIsDeleting(false);
    }
  };

  const statusFilters = [
    { value: 'all', label: 'Semua' },
    { value: 'belum_selesai', label: 'Belum Selesai' },
    { value: JOB_STATUS.TREATMENT, label: JOB_STATUS_LABELS[JOB_STATUS.TREATMENT] },
    { value: JOB_STATUS.QC, label: JOB_STATUS_LABELS[JOB_STATUS.QC] },
    { value: JOB_STATUS.REWORK, label: JOB_STATUS_LABELS[JOB_STATUS.REWORK] },
    { value: JOB_STATUS.COMPLETED, label: JOB_STATUS_LABELS[JOB_STATUS.COMPLETED] },
  ];

  const filteredJobs = useMemo(() => {
    const filtered = jobs.filter((job) => {
      const q = search.toLowerCase();
      const itemName = job.item?.item_name || '';
      const itemCode = job.item?.item_code || '';
      const brand = job.item?.brand || '';
      const matchSearch =
        job.job_number.toLowerCase().includes(q) ||
        itemName.toLowerCase().includes(q) ||
        itemCode.toLowerCase().includes(q) ||
        brand.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'belum_selesai'
          ? job.status !== JOB_STATUS.COMPLETED
          : job.status === statusFilter);
      return matchSearch && matchStatus;
    });

    const getTime = (job) => {
      const t = new Date(job.received_at || job.created_at || 0).getTime();
      return Number.isNaN(t) ? 0 : t;
    };

    return filtered.sort((a, b) => {
      const diff = getTime(a) - getTime(b);
      if (diff !== 0) return sortOrder === 'asc' ? diff : -diff;
      // tie-breaker stabil
      return sortOrder === 'asc' ? (a.id || 0) - (b.id || 0) : (b.id || 0) - (a.id || 0);
    });
  }, [jobs, search, statusFilter, sortOrder]);

  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage) || 1;
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredJobs.slice(start, start + itemsPerPage);
  }, [filteredJobs, currentPage]);

  const columns = [
    {
      header: (
        <div className="inline-flex items-center gap-1.5">
          <span>Nomor Job &amp; QR Token</span>
          <button
            type="button"
            onClick={() => { setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc')); setCurrentPage(1); }}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title={sortOrder === 'desc' ? 'Urutkan: Terbaru ke Terlama' : 'Urutkan: Terlama ke Terbaru'}
            aria-label={sortOrder === 'desc' ? 'Urutkan Terlama' : 'Urutkan Terbaru'}
          >
            {sortOrder === 'desc' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      ),
      key: 'job_number',
      render: (row) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-900">{row.job_number}</span>
            {row.priority === 'urgent' && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                URGENT
              </span>
            )}
          </div>
          <div className="text-[11px] font-mono text-slate-400 mt-0.5 truncate max-w-xs">
            {row.qr_code?.token || '-'}
          </div>
        </div>
      ),
    },
    {
      header: 'Nama Komponen & Barang',
      key: 'item_name',
      render: (row) => (
        <div>
          <div className="font-medium text-slate-800">{row.item?.item_name || '-'}</div>
          <div className="text-xs text-slate-400 font-mono">
            {row.item?.item_code} {row.item?.brand ? `• ${row.item.brand}` : ''}
          </div>
        </div>
      ),
    },
    {
      header: 'Status Aktif',
      key: 'status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      header: 'Progres Treatment',
      key: 'treatments',
      render: (row) => {
        const trts = row.job_treatments || [];
        const completed = trts.filter((t) => t.completed_at).length;
        const total = trts.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return (
          <div className="w-36">
            <div className="flex justify-between text-[11px] text-slate-500 mb-1 font-mono">
              <span>{completed} / {total} Tindakan</span>
              <span>{percent}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  row.status === JOB_STATUS.COMPLETED
                    ? 'bg-emerald-500'
                    : row.status === JOB_STATUS.REWORK
                    ? 'bg-rose-500'
                    : 'bg-blue-600'
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      header: 'Diterima',
      key: 'received_at',
      render: (row) => (
        <span className="text-slate-500 text-xs font-mono">
          {formatDate(row.received_at || row.created_at)}
        </span>
      ),
    },
    {
      header: 'Aksi',
      key: 'action',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap sm:flex-nowrap">
          <Button
            size="xs"
            variant="outline"
            className="!px-2 !py-2"
            onClick={() => navigate(`/admin/jobs/${row.id}/edit`)}
            title="Edit Job"
            aria-label="Edit Job"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            size="xs"
            variant="outline"
            className="!px-2 !py-2"
            onClick={() => navigate(`/admin/jobs/${row.id}`)}
            title="Buka Detail Job"
            aria-label="Buka Detail Job"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Button>
          <Button
            size="xs"
            variant="outline"
            className="!px-2 !py-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
            onClick={() => handleOpenDelete(row)}
            title="Hapus Job"
            aria-label="Hapus Job"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Daftar Pekerjaan (Jobs)</h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola dan pantau seluruh order reparasi aktif maupun historis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchJobs} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Refresh
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => navigate('/admin/jobs/create')}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Registrasi Job Baru
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {error}
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <Input
                placeholder="Cari No. Job atau Komponen..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <span className="text-xs text-slate-400 mr-1 hidden sm:inline">Status:</span>
              {statusFilters.map((filter) => {
                const count =
                  filter.value === 'all'
                    ? jobs.length
                    : filter.value === 'belum_selesai'
                    ? jobs.filter((j) => j.status !== JOB_STATUS.COMPLETED).length
                    : jobs.filter((j) => j.status === filter.value).length;
                const isActive = statusFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => { setStatusFilter(filter.value); setCurrentPage(1); }}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                      isActive
                        ? filter.value === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}

            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jobs Data Table */}
      <Card>
        <CardContent className="p-0">
          <Table
            columns={columns}
            data={paginatedJobs}
            isLoading={isLoading}
            emptyMessage="Tidak ada pekerjaan yang cocok dengan kriteria pencarian."
          />
        </CardContent>

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Menampilkan {paginatedJobs.length} dari {filteredJobs.length} Job
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold ${
                    currentPage === idx + 1
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Modal Konfirmasi Hapus Job */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDelete}
        title="Hapus Job?"
        subtitle="Tindakan ini tidak dapat dibatalkan"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {deleteError}
            </div>
          )}

          <p className="text-sm text-slate-700">
            Apakah Anda yakin ingin menghapus Job{' '}
            <span className="font-mono font-semibold text-slate-900">
              {jobToDelete?.job_number || '-'}
            </span>{' '}
            beserta seluruh data aktivitas, Treatment, dokumentasi, dan relasi yang terkait? Tindakan ini tidak dapat dibatalkan.
          </p>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Nomor Job</span>
              <span className="font-mono font-semibold text-slate-900 text-right">
                {jobToDelete?.job_number || '-'}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Nama Komponen / Barang</span>
              <span className="font-medium text-slate-900 text-right">
                {jobToDelete?.item?.item_name || '-'}{' '}
                {jobToDelete?.item?.item_code ? (
                  <span className="font-mono text-slate-500">({jobToDelete.item.item_code})</span>
                ) : null}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
            Peringatan: seluruh data turunan yang terkait Job ini (treatment, aktivitas/log, penugasan worker & vendor, dokumentasi/foto, inspeksi QC, riwayat rework, event, dan QR) akan dihapus. Data master (barang, treatment, worker, vendor) tidak akan dihapus.
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={handleCloseDelete} disabled={isDeleting}>
              Batal
            </Button>
            <Button type="button" variant="danger" onClick={handleConfirmDelete} isLoading={isDeleting}>
              Hapus Permanen
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Jobs;
