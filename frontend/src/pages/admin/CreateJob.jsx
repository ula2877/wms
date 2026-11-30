import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Package,
  Search,
  Wrench,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  AlertCircle,
} from 'lucide-react';
import Card, { CardHeader, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import itemService from '../../services/itemService';
import treatmentService from '../../services/treatmentService';
import userService from '../../services/userService';
import jobService from '../../services/jobService';

const toDateInputValue = (value) => {
  if (!value) return '';
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export const CreateJob = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const submissionPrefill = !isEditMode ? location.state?.clientSubmission : null;

  const [items, setItems] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [isLoadingMaster, setIsLoadingMaster] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentStep, setCurrentStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Data Barang
  const [isNewItem, setIsNewItem] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [newItemData, setNewItemData] = useState({
    item_code: '',
    name: '',
    brand: '',
    model: '',
    serial_number: '',
    description: '',
  });
  const [receivedDate, setReceivedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState('normal');
  const [initialCondition, setInitialCondition] = useState('');
  const [jobNumber, setJobNumber] = useState('');
  const [existingQrToken, setExistingQrToken] = useState('');

  // Step 2: Analisis
  const [analysisResult, setAnalysisResult] = useState('');
  const [damageNotes, setDamageNotes] = useState('');

  // Step 3: Penentuan Treatment
  const [selectedTreatments, setSelectedTreatments] = useState([]);
  const [deletedTreatmentIds, setDeletedTreatmentIds] = useState([]);
  const [clientSubmissionId, setClientSubmissionId] = useState(null);
  const [clientSubmissionRef, setClientSubmissionRef] = useState('');

  const fetchTreatmentVendors = async (rowId, treatmentId) => {
    if (!treatmentId) {
      setSelectedTreatments((prev) =>
        prev.map((t) =>
          t.id === rowId
            ? { ...t, availableVendors: [], vendorsLoading: false, vendorsError: '' }
            : t
        )
      );
      return;
    }

    setSelectedTreatments((prev) =>
      prev.map((t) =>
        t.id === rowId ? { ...t, vendorsLoading: true, vendorsError: '' } : t
      )
    );

    try {
      const data = await treatmentService.getTreatmentVendors(treatmentId);
      const vendorsList = Array.isArray(data) ? data : [];
      setSelectedTreatments((prev) =>
        prev.map((t) => {
          if (t.id !== rowId) return t;
          const vendorStillValid = vendorsList.some(
            (v) => Number(v.id) === Number(t.vendor_id)
          );
          return {
            ...t,
            availableVendors: vendorsList,
            vendorsLoading: false,
            vendorsError: '',
            vendor_id: vendorStillValid ? t.vendor_id : null,
            vendor_name: vendorStillValid ? t.vendor_name : null,
          };
        })
      );
    } catch (err) {
      setSelectedTreatments((prev) =>
        prev.map((t) =>
          t.id === rowId
            ? {
                ...t,
                availableVendors: [],
                vendorsLoading: false,
                vendorsError:
                  err?.response?.data?.message || 'Gagal memuat daftar vendor.',
              }
            : t
        )
      );
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      setIsLoadingMaster(true);
      setErrorMsg('');
      setDeletedTreatmentIds([]);
      try {
        const [itemsData, trtsData, usersData, jobData] = await Promise.all([
          itemService.getItems(),
          treatmentService.getTreatments(),
          userService.getUsers({ role: 'worker' }),
          isEditMode ? jobService.getJobById(id) : Promise.resolve(null),
        ]);

        if (!mounted) return;

        const itemsList = Array.isArray(itemsData) ? itemsData : [];
        const treatmentsList = Array.isArray(trtsData) ? trtsData : [];
        const usersList = Array.isArray(usersData) ? usersData : [];
        const activeWorkers = usersList.filter((u) => u.is_active);

        setItems(itemsList);
        setTreatments(treatmentsList);
        setWorkers(activeWorkers);

        if (isEditMode && jobData) {
          const job = jobData;
          setJobNumber(job.job_number || '');
          setExistingQrToken(job.qr_code?.token || '');
          setIsNewItem(false);
          setSelectedItemId(String(job.item_id || job.item?.id || ''));
          setReceivedDate(toDateInputValue(job.received_at) || new Date().toISOString().split('T')[0]);
          setPriority(job.priority || 'normal');
          setInitialCondition(job.initial_condition || '');
          setAnalysisResult(job.analysis || '');
          setDamageNotes(job.problem_description || '');

          const mappedTreatments = (job.job_treatments || [])
            .slice()
            .sort((a, b) => (a.sequence || 0) - (b.sequence || 0))
            .map((t, idx) => {
              const logs = t.treatment_logs || [];
              const hasHistory = Boolean(
                t.started_at || t.completed_at || logs.length > 0
              );
              return {
                id: Date.now() + idx + Math.floor(Math.random() * 1000),
                jobTreatmentId: t.id,
                hasHistory,
                treatment_id: t.treatment_id,
                treatment_name: t.treatment?.treatment_name || t.treatment_name || '',
                execution_type: t.execution_type || 'internal',
                worker_id: t.worker_id || null,
                worker_name: t.worker?.name || t.worker_name || '',
                vendor_id: t.vendor_id || null,
                vendor_name: t.vendor?.vendor_name || null,
                estimated_duration: t.estimated_duration ?? t.treatment?.estimated_duration ?? '',
                availableVendors: [],
                vendorsLoading: false,
                vendorsError: '',
              };
            });

          const finalTreatments = mappedTreatments.length > 0 ? mappedTreatments : [];
          setSelectedTreatments(finalTreatments);
          finalTreatments.forEach((row) => {
            if (row.treatment_id) fetchTreatmentVendors(row.id, row.treatment_id);
          });
        } else {
          // Create mode defaults
          const prefill = submissionPrefill;
          if (prefill) {
            setClientSubmissionId(prefill.id || null);
            setClientSubmissionRef(prefill.reference_number || '');
            const matchedItem = prefill.item_id
              ? itemsList.find((it) => String(it.id) === String(prefill.item_id))
              : itemsList.find(
                  (it) =>
                    prefill.serial_number &&
                    it.serial_number &&
                    String(it.serial_number).trim().toLowerCase() === String(prefill.serial_number).trim().toLowerCase()
                );

            if (matchedItem) {
              setIsNewItem(false);
              setSelectedItemId(String(matchedItem.id));
            } else {
              // fallback aman: seharusnya saat diterima item sudah dibuat, tapi jangan blokir admin
              setIsNewItem(true);
              setNewItemData((prev) => ({
                ...prev,
                item_code: prev.item_code || `ITM-${new Date().getFullYear()}-${String(itemsList.length + 1).padStart(3, '0')}`,
                name: prefill.item_name || '',
                brand: prefill.brand || '',
                model: prefill.model || '',
                serial_number: prefill.serial_number || '',
                description: prefill.specifications || '',
              }));
            }

            // Step 1: keluhan/kondisi awal dari client. Step 2: diagnosis/analisis diisi admin.
            const clientComplaint = [
              prefill.damage_description || '',
              prefill.current_condition ? `Kondisi saat ini: ${prefill.current_condition}` : '',
            ].filter(Boolean).join('\n');
            setInitialCondition(clientComplaint);
            setDamageNotes('');
            setAnalysisResult('');
          } else {
            if (itemsList.length > 0) {
              setSelectedItemId(String(itemsList[0].id));
            } else {
              setIsNewItem(true);
            }

            setNewItemData((prev) => ({
              ...prev,
              item_code: `ITM-${new Date().getFullYear()}-${String(itemsList.length + 1).padStart(3, '0')}`,
            }));
          }

          if (treatmentsList.length > 0) {
            const firstTreatment = treatmentsList[0];
            const firstTreatmentWorkers = activeWorkers.filter((worker) =>
              worker.treatment_skills?.some((skill) => Number(skill.id) === Number(firstTreatment.id))
            );
            const initialRow = {
              id: Date.now(),
              jobTreatmentId: null,
              hasHistory: false,
              treatment_id: firstTreatment.id,
              treatment_name: firstTreatment.treatment_name,
              execution_type: 'internal',
              worker_id: firstTreatmentWorkers[0]?.id || null,
              worker_name: firstTreatmentWorkers[0]?.name || '',
              vendor_id: null,
              vendor_name: null,
              estimated_duration: firstTreatment.estimated_duration || '',
              instructions: '',
              availableVendors: [],
              vendorsLoading: false,
              vendorsError: '',
            };
            setSelectedTreatments([initialRow]);
            fetchTreatmentVendors(initialRow.id, firstTreatment.id);
          } else {
            setSelectedTreatments([]);
          }
        }
      } catch (err) {
        if (!mounted) return;
        setErrorMsg(
          isEditMode
            ? err?.response?.data?.message || 'Gagal memuat data Job untuk diedit.'
            : 'Gagal memuat master data. Pastikan koneksi backend aktif.'
        );
      } finally {
        if (mounted) setIsLoadingMaster(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEditMode]);

  // Validation per step
  const handleNextStep = () => {
    setErrorMsg('');
    if (currentStep === 1) {
      if (!isEditMode) {
        if (isNewItem) {
          if (!newItemData.item_code.trim() || !newItemData.name.trim()) {
            setErrorMsg('Kode dan nama barang baru wajib diisi.');
            return;
          }
        } else {
          if (!selectedItemId) {
            setErrorMsg('Silakan pilih salah satu barang yang terdaftar.');
            return;
          }
        }
      }
      if (!initialCondition.trim()) {
        setErrorMsg('Kondisi awal / keluhan barang saat diterima wajib diisi.');
        return;
      }
    }

    if (currentStep === 2) {
      if (!analysisResult.trim()) {
        setErrorMsg('Hasil analisis teknis Admin wajib diisi.');
        return;
      }
    }

    if (currentStep === 3) {
      if (selectedTreatments.length === 0) {
        setErrorMsg('Minimal tentukan 1 treatment yang harus dikerjakan.');
        return;
      }
      for (let i = 0; i < selectedTreatments.length; i++) {
        const t = selectedTreatments[i];
        if (!t.worker_id) {
          setErrorMsg(`Treatment urutan ke-${i + 1} wajib memiliki Worker Penanggung Jawab (PIC).`);
          return;
        }
        if (t.execution_type === 'vendor' && !t.vendor_id) {
          setErrorMsg(`Treatment urutan ke-${i + 1} berjenis Vendor, sehingga Vendor wajib dipilih.`);
          return;
        }
      }
    }

    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const handlePrevStep = () => {
    setErrorMsg('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleAddTreatment = () => {
    const defaultTrt = treatments[0];
    const defaultWorker = workers.find((worker) =>
      worker.treatment_skills?.some((skill) => Number(skill.id) === Number(defaultTrt?.id))
    );
    const rowId = Date.now() + Math.floor(Math.random() * 1000);
    const newRow = {
      id: rowId,
      jobTreatmentId: null,
      hasHistory: false,
      treatment_id: defaultTrt?.id || 1,
      treatment_name: defaultTrt?.treatment_name || '',
      execution_type: 'internal',
      worker_id: defaultWorker?.id || null,
      worker_name: defaultWorker?.name || '',
      vendor_id: null,
      vendor_name: null,
      estimated_duration: defaultTrt?.estimated_duration || '',
      instructions: '',
      availableVendors: [],
      vendorsLoading: false,
      vendorsError: '',
    };
    setSelectedTreatments((prev) => [...prev, newRow]);
    if (defaultTrt?.id) {
      fetchTreatmentVendors(rowId, defaultTrt.id);
    }
  };

  const handleRemoveTreatment = (index) => {
    const row = selectedTreatments[index];
    if (!row) return;
    if (row.jobTreatmentId && row.hasHistory) {
      setErrorMsg(
        'Treatment yang sudah memiliki riwayat pengerjaan tidak dapat dihapus. Riwayat aktivitas dan dokumentasi dipertahankan.'
      );
      return;
    }
    if (row.jobTreatmentId && !row.hasHistory) {
      setDeletedTreatmentIds((prev) =>
        prev.includes(row.jobTreatmentId) ? prev : [...prev, row.jobTreatmentId]
      );
    }
    setSelectedTreatments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveTreatment = (index, direction) => {
    const updated = [...selectedTreatments];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= updated.length) return;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setSelectedTreatments(updated);
  };

  const handleTreatmentChange = (index, field, value) => {
    const current = selectedTreatments[index];
    if (!current) return;

    if (field === 'treatment_id') {
      const treatmentId = Number(value);
      const trtObj = treatments.find((t) => Number(t.id) === treatmentId);
      const compatibleWorkers = workers.filter((worker) =>
        worker.treatment_skills?.some((skill) => Number(skill.id) === treatmentId)
      );
      const workerStillValid = compatibleWorkers.some(
        (worker) => Number(worker.id) === Number(current.worker_id)
      );

      setSelectedTreatments((prev) =>
        prev.map((row, i) =>
          i === index
            ? {
                ...row,
                treatment_id: treatmentId,
                treatment_name: trtObj?.treatment_name || '',
                estimated_duration: trtObj?.estimated_duration || '',
                worker_id: workerStillValid ? row.worker_id : null,
                worker_name: workerStillValid ? row.worker_name : '',
                vendor_id: null,
                vendor_name: null,
                availableVendors: [],
                vendorsLoading: false,
                vendorsError: '',
              }
            : row
        )
      );
      fetchTreatmentVendors(current.id, treatmentId);
      return;
    }

    if (field === 'execution_type') {
      setSelectedTreatments((prev) =>
        prev.map((row, i) => {
          if (i !== index) return row;
          if (value === 'internal') {
            return {
              ...row,
              execution_type: value,
              vendor_id: null,
              vendor_name: null,
            };
          }
          return { ...row, execution_type: value };
        })
      );
      if (value === 'vendor' && !current.availableVendors?.length && !current.vendorsLoading) {
        fetchTreatmentVendors(current.id, current.treatment_id);
      }
      return;
    }

    if (field === 'worker_id') {
      const workerObj = workers.find((w) => Number(w.id) === Number(value));
      setSelectedTreatments((prev) =>
        prev.map((row, i) =>
          i === index
            ? {
                ...row,
                worker_id: value ? Number(value) : null,
                worker_name: workerObj?.name || '',
              }
            : row
        )
      );
      return;
    }

    if (field === 'estimated_duration') {
      setSelectedTreatments((prev) =>
        prev.map((row, i) => (i === index ? { ...row, estimated_duration: value } : row))
      );
      return;
    }

    if (field === 'vendor_id') {
      const vendorObj = (current.availableVendors || []).find(
        (v) => Number(v.id) === Number(value)
      );
      setSelectedTreatments((prev) =>
        prev.map((row, i) =>
          i === index
            ? {
                ...row,
                vendor_id: value ? Number(value) : null,
                vendor_name: vendorObj?.vendor_name || null,
              }
            : row
        )
      );
      return;
    }

    setSelectedTreatments((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const getCompatibleWorkers = (treatmentId) =>
    workers.filter((worker) =>
      worker.treatment_skills?.some((skill) => Number(skill.id) === Number(treatmentId))
    );

  // Final submission
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const treatmentsPayload = selectedTreatments.map((t, idx) => ({
        ...(t.jobTreatmentId ? { id: t.jobTreatmentId } : {}),
        treatment_id: t.treatment_id,
        worker_id: t.worker_id,
        execution_type: t.execution_type || 'internal',
        vendor_id: t.execution_type === 'vendor' ? t.vendor_id : null,
        sequence: idx + 1,
        estimated_duration: t.estimated_duration || null,
      }));

      if (isEditMode) {
        const payload = {
          problem_description: damageNotes || initialCondition,
          initial_condition: initialCondition,
          analysis: analysisResult,
          priority,
          treatments: treatmentsPayload,
          ...(deletedTreatmentIds.length > 0 ? { deleted_treatment_ids: deletedTreatmentIds } : {}),
        };
        await jobService.updateJob(id, payload);
        navigate(`/admin/jobs/${id}`);
      } else {
        const payload = {
          problem_description: damageNotes || initialCondition,
          initial_condition: initialCondition,
          analysis: analysisResult,
          received_at: receivedDate,
          priority,
          treatments: treatmentsPayload,
        };
        if (clientSubmissionId) {
          payload.client_submission_id = clientSubmissionId;
        }

        if (isNewItem) {
          payload.new_item = {
            item_code: newItemData.item_code,
            item_name: newItemData.name,
            brand: newItemData.brand,
            model: newItemData.model,
            serial_number: newItemData.serial_number,
            description: newItemData.description,
          };
        } else {
          payload.item_id = Number(selectedItemId);
        }

        const res = await jobService.createJob(payload);
        navigate(`/admin/jobs/${res.job.id}`);
      }
    } catch (err) {
      const data = err?.response?.data;
      let msg = '';
      if (data?.errors && typeof data.errors === 'object') {
        const firstKey = Object.keys(data.errors)[0];
        const firstError = firstKey ? data.errors[firstKey] : null;
        if (Array.isArray(firstError) && firstError.length > 0) msg = firstError[0];
        else if (typeof firstError === 'string') msg = firstError;
      }
      if (!msg) {
        msg = data?.message || err?.message || (isEditMode ? 'Gagal menyimpan perubahan Job.' : 'Gagal membuat Job reparasi.');
      }
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { number: 1, title: 'Data Barang', icon: Package },
    { number: 2, title: 'Analisis Teknis', icon: Search },
    { number: 3, title: 'Penentuan Treatment', icon: Wrench },
    { number: 4, title: isEditMode ? 'Review & Simpan' : 'Review & Terbitkan', icon: CheckCircle2 },
  ];

  if (isLoadingMaster) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {isEditMode ? 'Memuat Data Job...' : 'Menyiapkan Formulir Pembuatan Job...'}
          </p>
        </div>
      </div>
    );
  }

  const selectedItemObj = items.find((i) => String(i.id) === String(selectedItemId));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          {isEditMode ? 'Edit Job Reparasi' : 'Registrasi Job Reparasi Baru'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isEditMode
            ? `Perbarui informasi Job ${jobNumber || ''} tanpa mengubah nomor Job dan QR Token.`
            : 'Ikuti tahapan alur penerimaan, analisis kerusakan, hingga penugasan treatment'}
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((s) => {
          const Icon = s.icon;
          const isPassed = currentStep > s.number;
          const isCurrent = currentStep === s.number;

          return (
            <div
              key={s.number}
              className={`p-3 rounded-xl border transition-all flex items-center gap-3 ${
                isCurrent
                  ? 'bg-blue-50/80 border-blue-500 text-blue-900 shadow-xs'
                  : isPassed
                  ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : isPassed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isPassed ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono tracking-wider uppercase font-semibold">
                  Langkah {s.number}
                </div>
                <div className="text-xs font-bold truncate">{s.title}</div>
              </div>
            </div>
          );
        })}
      </div>

      {clientSubmissionId && !isEditMode && (
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
          <span>
            Form ini diprefill dari pengajuan client <span className="font-mono font-semibold">{clientSubmissionRef || submissionPrefill?.reference_number}</span>. Data barang & keluhan client sudah diisi otomatis; admin tinggal verifikasi dan melanjutkan pembuatan Job.
          </span>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: DATA BARANG MASUK */}
      {currentStep === 1 && (
        <Card>
          <CardHeader
            title="Tahap 1: Penerimaan Barang & Kondisi Awal"
            subtitle={
              isEditMode
                ? 'Informasi barang dan kondisi awal Job (identitas Job/QR tetap dipertahankan)'
                : 'Pilih mesin yang sudah pernah masuk atau daftarkan unit baru'
            }
          />
          <CardContent className="space-y-5">
            {isEditMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nomor Job
                  </label>
                  <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-mono font-semibold text-slate-800">
                    {jobNumber || '-'}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    QR Token
                  </label>
                  <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-mono text-slate-700 truncate">
                    {existingQrToken || '-'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                  <input
                    type="radio"
                    name="itemType"
                    checked={!isNewItem}
                    onChange={() => setIsNewItem(false)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  Pilih Dari Data Barang Terdaftar
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                  <input
                    type="radio"
                    name="itemType"
                    checked={isNewItem}
                    onChange={() => setIsNewItem(true)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  + Daftarkan Barang Baru
                </label>
              </div>
            )}

            {!isNewItem ? (
              <div className="space-y-4">
                {!isEditMode && (
                  <Select
                    label="Pilih Barang / Mesin"
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    options={items.map((it) => ({
                      value: String(it.id),
                      label: `${it.item_code} - ${it.item_name} (${it.brand || '-'} / SN: ${it.serial_number || '-'})`,
                    }))}
                  />
                )}

                {selectedItemObj && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Kode</span>
                      <span className="font-mono font-bold text-slate-800">{selectedItemObj.item_code}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Nama</span>
                      <span className="font-semibold text-slate-800">{selectedItemObj.item_name}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Merek / Model</span>
                      <span className="text-slate-800">{selectedItemObj.brand} {selectedItemObj.model}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Serial Number</span>
                      <span className="font-mono text-slate-800">{selectedItemObj.serial_number || '-'}</span>
                    </div>
                  </div>
                )}

                {isEditMode && !selectedItemObj && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    Data barang terkait Job ini ditampilkan sesuai data tersimpan.
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Kode Barang"
                    value={newItemData.item_code}
                    onChange={(e) => setNewItemData({ ...newItemData, item_code: e.target.value })}
                    required
                    disabled={isEditMode}
                  />
                  <Input
                    label="Nomor Seri / S/N"
                    value={newItemData.serial_number}
                    onChange={(e) => setNewItemData({ ...newItemData, serial_number: e.target.value })}
                    placeholder="SN-12345"
                    disabled={isEditMode}
                  />
                </div>
                <Input
                  label="Nama Barang / Mesin"
                  value={newItemData.name}
                  onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
                  placeholder="Contoh: Hydraulic Pump Unit 200 Bar"
                  required
                  disabled={isEditMode}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Merek"
                    value={newItemData.brand}
                    onChange={(e) => setNewItemData({ ...newItemData, brand: e.target.value })}
                    placeholder="Rexroth, Makino, dll"
                    disabled={isEditMode}
                  />
                  <Input
                    label="Model / Tipe"
                    value={newItemData.model}
                    onChange={(e) => setNewItemData({ ...newItemData, model: e.target.value })}
                    placeholder="A10VSO"
                    disabled={isEditMode}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <Input
                type="date"
                label="Tanggal Penerimaan Barang"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                required={!isEditMode}
                disabled={isEditMode}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Kondisi Awal & Keluhan Pelanggan <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={initialCondition}
                onChange={(e) => setInitialCondition(e.target.value)}
                placeholder="Keluhan client / kondisi fisik barang saat diterima..."
                className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">Diisi dari input client (bisa disesuaikan admin jika perlu).</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 2: ANALISIS KERUSAKAN */}
      {currentStep === 2 && (
        <Card>
          <CardHeader
            title="Tahap 2: Analisis Kerusakan Barang"
            subtitle="Pemeriksaan mendalam kondisi teknis oleh Admin / Lead Engineer"
          />
          <CardContent className="space-y-4">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Keluhan Client (referensi)</span>
              <p className="text-xs text-slate-700 whitespace-pre-wrap">{initialCondition || '-'}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Hasil Analisis & Diagnosa Kerusakan <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={analysisResult}
                onChange={(e) => setAnalysisResult(e.target.value)}
                placeholder="Hasil pemeriksaan teknis, diagnosis penyebab kerusakan, pengukuran, temuan pembongkaran..."
                className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">Diisi oleh Admin setelah pemeriksaan, sebagai dasar penentuan treatment.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Catatan Komponen / Part yang Rusak
              </label>
              <textarea
                rows={3}
                value={damageNotes}
                onChange={(e) => setDamageNotes(e.target.value)}
                placeholder="Daftar part aus, retak, atau perlu rekondisi..."
                className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 3: PENENTUAN TREATMENT & PENUGASAN */}
      {currentStep === 3 && (
        <Card>
          <CardHeader
            title="Tahap 3: Rencana Treatment & Penugasan"
            subtitle="Setiap treatment wajib memiliki Worker PIC; pilih vendor hanya jika pengerjaan diserahkan ke pihak eksternal"
            action={
              <Button
                variant="outline"
                size="xs"
                onClick={handleAddTreatment}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Tambah Treatment
              </Button>
            }
          />
          <CardContent className="space-y-4">
            {selectedTreatments.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3 relative group"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      Treatment Urutan Ke-{idx + 1}
                    </span>
                    {isEditMode && item.jobTreatmentId && (
                      <span className="text-[10px] font-mono text-slate-400">
                        #{item.jobTreatmentId}
                      </span>
                    )}
                    {item.hasHistory && (
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                        Riwayat Tersimpan
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={idx === 0}
                      onClick={() => handleMoveTreatment(idx, 'up')}
                      title="Geser ke Atas"
                    >
                      <MoveUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={idx === selectedTreatments.length - 1}
                      onClick={() => handleMoveTreatment(idx, 'down')}
                      title="Geser ke Bawah"
                    >
                      <MoveDown className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                      onClick={() => handleRemoveTreatment(idx)}
                      title={item.hasHistory ? 'Treatment dengan riwayat tidak dapat dihapus' : 'Hapus Treatment'}
                      disabled={Boolean(item.hasHistory)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Pilih Jenis Treatment"
                    value={item.treatment_id}
                    onChange={(e) => handleTreatmentChange(idx, 'treatment_id', e.target.value)}
                    options={treatments.map((t) => ({
                      value: t.id,
                      label: t.treatment_name,
                    }))}
                  />

                  <Input
                    label="Estimasi Waktu"
                    value={item.estimated_duration || ''}
                    onChange={(e) => handleTreatmentChange(idx, 'estimated_duration', e.target.value)}
                    placeholder="Contoh: 2 jam / 1 hari"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Jenis Pengerjaan"
                    value={item.execution_type || 'internal'}
                    onChange={(e) => handleTreatmentChange(idx, 'execution_type', e.target.value)}
                    options={[
                      { value: 'internal', label: 'Internal (dikerjakan Worker)' },
                      { value: 'vendor', label: 'Vendor (dikerjakan pihak eksternal)' },
                    ]}
                  />
                  <div className="hidden sm:block" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Worker Penanggung Jawab (PIC)"
                    value={item.worker_id || ''}
                    onChange={(e) => handleTreatmentChange(idx, 'worker_id', e.target.value)}
                    options={[
                      { value: '', label: '-- Pilih Worker PIC --' },
                      ...getCompatibleWorkers(item.treatment_id).map((w) => ({ value: w.id, label: w.name })),
                    ]}
                  />

                  {item.execution_type === 'vendor' ? (
                    <Select
                      label="Vendor Pelaksana"
                      value={item.vendor_id || ''}
                      onChange={(e) => handleTreatmentChange(idx, 'vendor_id', e.target.value)}
                      disabled={item.vendorsLoading}
                      helperText={
                        item.vendorsError
                          ? item.vendorsError
                          : item.vendorsLoading
                          ? 'Memuat daftar vendor...'
                          : (item.availableVendors || []).length === 0
                          ? 'Tidak ada vendor aktif dengan kompetensi untuk treatment ini.'
                          : ''
                      }
                      options={[
                        {
                          value: '',
                          label: item.vendorsLoading ? '-- Memuat vendor... --' : '-- Pilih Vendor --',
                        },
                        ...(item.availableVendors || []).map((v) => ({
                          value: v.id,
                          label: v.vendor_name,
                        })),
                      ]}
                    />
                  ) : (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500 flex items-center">
                      Pekerjaan internal tidak memerlukan vendor. Worker PIC akan mengerjakan langsung.
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 bg-blue-50/60 border border-blue-200/70 rounded-lg p-2.5">
                  {item.execution_type === 'vendor'
                    ? 'Vendor mengerjakan pekerjaan fisik. Worker PIC tetap bertanggung jawab memantau, mendokumentasikan, dan memverifikasi hasil pekerjaan vendor.'
                    : 'Worker PIC bertugas mengerjakan treatment secara langsung serta mencatat aktivitas dan dokumentasi.'}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* STEP 4: REVIEW */}
      {currentStep === 4 && (
        <Card>
          <CardHeader
            title={isEditMode ? 'Tahap 4: Review & Simpan Perubahan' : 'Tahap 4: Review Akhir & Terbitkan QR Code'}
            subtitle={
              isEditMode
                ? 'Periksa perubahan sebelum menyimpan. Nomor Job dan QR Token tetap dipertahankan.'
                : 'Periksa seluruh ringkasan sebelum menerbitkan QR Code pekerjaan ini'
            }
          />
          <CardContent className="space-y-5">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-200/80 pb-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase mb-1.5">Prioritas Job</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPriority('normal')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        priority === 'normal'
                          ? 'bg-slate-800 text-white border-slate-800'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriority('urgent')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        priority === 'urgent'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-rose-600 border-rose-300 hover:bg-rose-50'
                      }`}
                    >
                      Urgent
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Pilih <strong>Urgent</strong> untuk job yang perlu diprioritaskan.
                  </p>
                </div>
                <div className="flex items-end">
                  <div className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                    priority === 'urgent'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    Status Prioritas: {priority === 'urgent' ? 'URGENT' : 'NORMAL'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-slate-200/80 pb-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Barang</span>
                  <span className="font-bold text-slate-800">
                    {isNewItem ? newItemData.name : selectedItemObj?.item_name}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Kode Barang</span>
                  <span className="font-mono text-slate-700">
                    {isNewItem ? newItemData.item_code : selectedItemObj?.item_code}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Merek</span>
                  <span className="text-slate-700">
                    {isNewItem ? newItemData.brand : selectedItemObj?.brand || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Tanggal Masuk</span>
                  <span className="font-mono text-slate-700">{receivedDate}</span>
                </div>
              </div>

              {isEditMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-200/80 pb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Nomor Job</span>
                    <span className="font-mono font-bold text-slate-800">{jobNumber || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">QR Token</span>
                    <span className="font-mono text-slate-700 break-all">{existingQrToken || '-'}</span>
                  </div>
                </div>
              )}

              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Kondisi Awal & Keluhan</span>
                <p className="text-slate-700 mt-0.5">{initialCondition}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Hasil Analisis Kerusakan</span>
                <p className="text-slate-700 mt-0.5">{analysisResult}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Urutan Treatment yang Akan Dikerjakan ({selectedTreatments.length})
              </h4>
              <div className="space-y-2">
                {selectedTreatments.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-mono font-bold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800">{t.treatment_name}</span>
                    </div>
                    <div className="text-right space-y-1">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          t.execution_type === 'vendor'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {t.execution_type === 'vendor' ? 'Vendor' : 'Internal'}
                      </span>
                      <div className="text-[11px] text-slate-500">
                        PIC:{' '}
                        <strong className="text-slate-800">
                          {t.worker_name || 'Belum dipilih'}
                        </strong>
                      </div>
                      {t.execution_type === 'vendor' && (
                        <div className="text-[11px] text-slate-500">
                          Vendor:{' '}
                          <strong className="text-slate-800">
                            {t.vendor_name || 'Belum dipilih'}
                          </strong>
                        </div>
                      )}
                      {t.estimated_duration && (
                        <div className="text-[11px] text-slate-500">
                          Estimasi: <strong className="text-slate-800">{t.estimated_duration}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {!isEditMode && (
              <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Setelah diterbitkan, sistem akan secara otomatis membuat <strong>1 Token QR Code unik</strong> untuk Job ini. QR Code yang sama akan digunakan oleh tim Teknisi dan QC.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={handlePrevStep}
          disabled={currentStep === 1 || isSubmitting}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Sebelumnya
        </Button>

        {currentStep < 4 ? (
          <Button
            variant="accent"
            onClick={handleNextStep}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Lanjut ke Langkah {currentStep + 1}
          </Button>
        ) : (
          <Button
            variant="accent"
            isLoading={isSubmitting}
            onClick={handleFinalSubmit}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            {isEditMode ? 'Simpan Perubahan' : 'Terbitkan Job & Buat QR Code'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default CreateJob;
