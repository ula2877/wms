import React from 'react';

/**
 * Ringkasan progres satu treatment.
 * Dihitung dari treatment_logs dan dokumen yang terkait, sehingga setiap
 * catatan progres/foto yang ditambahkan Worker langsung terlihat oleh Admin/QC.
 */
export const getTreatmentProgress = (treatment = {}) => {
  const logs = treatment.treatment_logs || [];
  const documents = logs.flatMap((log) => log.documents || []);
  const noteLogs = logs.filter((log) => (log.notes || '').trim() !== '');
  const latestLog = logs[0] || null;

  const isCompleted = Boolean(treatment.completed_at || treatment.status === 'completed');
  const isStarted = Boolean(treatment.started_at || treatment.status === 'in_progress');

  let percent = 0;
  if (isCompleted) {
    percent = 100;
  } else if (isStarted) {
    const noteBoost = Math.min(noteLogs.length * 8, 40);
    const documentBoost = Math.min(documents.length * 6, 24);
    percent = Math.min(85, 35 + noteBoost + documentBoost);
  }

  return {
    percent,
    activityCount: logs.length,
    noteCount: noteLogs.length,
    documentCount: documents.length,
    latestLog,
    isStarted,
    isCompleted,
  };
};

export const TreatmentProgress = ({ treatment, compact = false }) => {
  const progress = getTreatmentProgress(treatment);

  const barColor = progress.isCompleted
    ? 'bg-emerald-500'
    : progress.isStarted
    ? 'bg-blue-600'
    : 'bg-slate-300';

  return (
    <div className="rounded-lg border border-slate-200 bg-white/70 p-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Progres Pengerjaan
        </span>
        <span
          className={`font-mono font-bold text-[11px] ${
            progress.isCompleted ? 'text-emerald-700' : 'text-blue-700'
          }`}
        >
          {progress.percent}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${progress.percent}%` }}
        />
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
        <span>Aktivitas: <strong className="text-slate-700">{progress.activityCount}</strong></span>
        <span>Catatan: <strong className="text-slate-700">{progress.noteCount}</strong></span>
        <span>
          Foto/Dokumen: <strong className="text-slate-700">{progress.documentCount}</strong>
        </span>
      </div>
      {!compact && progress.latestLog?.notes && (
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 border-t border-slate-100 pt-1.5">
          <span className="font-semibold text-slate-500">Aktivitas terakhir:</span>{' '}
          {progress.latestLog.notes}
        </p>
      )}
    </div>
  );
};

export default TreatmentProgress;
