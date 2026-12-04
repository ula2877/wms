<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WorkshopRequest;
use App\Models\WorkshopRequestDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicWorkshopRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'area' => ['required', 'string', Rule::in(WorkshopRequest::AREAS)],
            'divisi' => ['required', 'string', Rule::in(WorkshopRequest::DIVISIONS)],
            'hac' => 'required|string|max:255',
            'no_notifikasi' => 'required|string|max:255',
            'issue' => 'required|string|max:5000',
            'status' => ['required', 'string', Rule::in(WorkshopRequest::STATUSES)],
            'to_be_planned' => 'required|date',
            'job_area_workshop' => 'required|array|min:1',
            'job_area_workshop.*' => ['required', 'string', Rule::in(WorkshopRequest::JOB_AREAS)],
            'remark' => 'nullable|string|max:5000',
            'documents' => 'nullable|array|max:5',
            'documents.*' => 'file|max:10240',
        ], [
            'nama.required' => 'Nama wajib diisi.',
            'area.required' => 'Area wajib dipilih.',
            'area.in' => 'Pilihan Area tidak valid.',
            'divisi.required' => 'Divisi wajib dipilih.',
            'divisi.in' => 'Pilihan Divisi tidak valid.',
            'hac.required' => 'HAC wajib diisi.',
            'no_notifikasi.required' => 'No Notifikasi wajib diisi.',
            'issue.required' => 'Issue wajib diisi.',
            'status.required' => 'Status wajib dipilih.',
            'status.in' => 'Pilihan Status tidak valid.',
            'to_be_planned.required' => 'Tanggal To Be Planned wajib diisi.',
            'to_be_planned.date' => 'Format tanggal To Be Planned tidak valid.',
            'job_area_workshop.required' => 'Job Area Workshop wajib dipilih minimal 1.',
            'job_area_workshop.array' => 'Format Job Area Workshop tidak valid.',
            'job_area_workshop.min' => 'Job Area Workshop wajib dipilih minimal 1.',
            'job_area_workshop.*.in' => 'Pilihan Job Area Workshop tidak valid.',
            'documents.max' => 'Maksimal 5 dokumen pendukung dapat diunggah.',
            'documents.*.file' => 'File dokumen pendukung tidak valid.',
            'documents.*.max' => 'Ukuran setiap dokumen pendukung maksimal 10 MB.',
        ]);

        $storedPaths = [];

        try {
            $workshopRequest = DB::transaction(function () use ($request, $validated, &$storedPaths) {
                $reference = $this->generateReferenceNumber();

                $workshopRequest = WorkshopRequest::create([
                    'reference_number' => $reference,
                    'nama' => $validated['nama'],
                    'area' => $validated['area'],
                    'divisi' => $validated['divisi'],
                    'hac' => $validated['hac'],
                    'no_notifikasi' => $validated['no_notifikasi'],
                    'issue' => $validated['issue'],
                    'status' => $validated['status'],
                    'to_be_planned' => $validated['to_be_planned'],
                    'job_area_workshop' => array_values(array_unique($validated['job_area_workshop'])),
                    'remark' => $validated['remark'] ?? null,
                ]);

                $documents = $request->file('documents', []);
                foreach ($documents as $file) {
                    $fileName = time() . '_' . Str::random(8) . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $file->getClientOriginalName());
                    $path = $file->storeAs('workshop_requests/' . $workshopRequest->id, $fileName, 'public');
                    $storedPaths[] = $path;

                    WorkshopRequestDocument::create([
                        'workshop_request_id' => $workshopRequest->id,
                        'file_name' => $file->getClientOriginalName(),
                        'file_path' => $path,
                        'file_type' => $file->getClientMimeType(),
                        'file_size' => $file->getSize(),
                    ]);
                }

                return $workshopRequest;
            });

            return response()->json([
                'message' => 'Permintaan pekerjaan workshop berhasil dikirim.',
                'reference_number' => $workshopRequest->reference_number,
                'workshop_request' => [
                    'id' => $workshopRequest->id,
                    'reference_number' => $workshopRequest->reference_number,
                    'created_at' => $workshopRequest->created_at,
                ],
            ], 201);
        } catch (\Throwable $e) {
            foreach ($storedPaths as $path) {
                if (Storage::disk('public')->exists($path)) {
                    Storage::disk('public')->delete($path);
                }
            }
            throw $e;
        }
    }

    private function generateReferenceNumber(): string
    {
        $date = now()->format('Ymd');

        for ($i = 0; $i < 20; $i++) {
            $candidate = sprintf('WRQ-%s-%s', $date, Str::upper(Str::random(8)));
            if (! WorkshopRequest::where('reference_number', $candidate)->exists()) {
                return $candidate;
            }
        }

        throw new \RuntimeException('Gagal membuat nomor referensi permintaan.');
    }
}
