<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClientSubmission;
use App\Models\ClientSubmissionDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PublicClientSubmissionController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'company_name' => 'nullable|string|max:255',
            'phone' => 'required|string|max:30',
            'email' => 'required|email|max:255',
            'address' => 'required|string|max:2000',
            'pic_name' => 'nullable|string|max:255',

            'item_name' => 'required|string|max:255',
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'serial_number' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:5000',
            // backward-compatible (ignored by simplified item form)
            'category' => 'nullable|string|max:100',
            'specifications' => 'nullable|string|max:5000',
            'quantity' => 'nullable|integer|min:1|max:10000',

            'damage_description' => 'required|string|max:5000',
            'current_condition' => 'nullable|string|max:5000',
            'previous_repair_history' => 'nullable|string|max:5000',
            'additional_notes' => 'nullable|string|max:5000',

            'agreement' => 'required|accepted',
            'photos' => 'nullable|array|max:5',
            'photos.*' => 'file|mimes:jpeg,jpg,png,webp|max:5120',
        ], [
            'client_name.required' => 'Nama lengkap wajib diisi.',
            'phone.required' => 'Nomor telepon / WhatsApp wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'address.required' => 'Alamat lengkap wajib diisi.',
            'item_name.required' => 'Nama barang / mesin wajib diisi.',
            'damage_description.required' => 'Deskripsi kerusakan wajib diisi.',
            'agreement.accepted' => 'Anda harus menyetujui bahwa informasi yang diberikan sudah benar.',
            'photos.max' => 'Maksimal 5 foto dapat diunggah.',
            'photos.*.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'photos.*.max' => 'Ukuran setiap foto maksimal 5 MB.',
            'photos.*.file' => 'File foto tidak valid.',
        ]);

        $storedPaths = [];

        try {
            $submission = DB::transaction(function () use ($request, $validated, &$storedPaths) {
                $reference = $this->generateReferenceNumber();

                $submission = ClientSubmission::create([
                    'reference_number' => $reference,
                    'client_name' => $validated['client_name'],
                    'company_name' => $validated['company_name'] ?? null,
                    'phone' => $validated['phone'],
                    'email' => $validated['email'],
                    'address' => $validated['address'],
                    'pic_name' => $validated['pic_name'] ?? null,
                    'item_name' => $validated['item_name'],
                    'category' => $validated['category'] ?? null,
                    'brand' => $validated['brand'] ?? null,
                    'model' => $validated['model'] ?? null,
                    'serial_number' => $validated['serial_number'] ?? null,
                    'specifications' => $validated['description'] ?? $validated['specifications'] ?? null,
                    'quantity' => $validated['quantity'] ?? 1,
                    'damage_description' => $validated['damage_description'],
                    'current_condition' => $validated['current_condition'] ?? null,
                    'previous_repair_history' => $validated['previous_repair_history'] ?? null,
                    'additional_notes' => $validated['additional_notes'] ?? null,
                    'submission_status' => ClientSubmission::STATUS_PENDING,
                ]);

                $photos = $request->file('photos', []);
                foreach ($photos as $file) {
                    $fileName = time() . '_' . Str::random(8) . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $file->getClientOriginalName());
                    $path = $file->storeAs('client_submissions/' . $submission->id, $fileName, 'public');
                    $storedPaths[] = $path;

                    ClientSubmissionDocument::create([
                        'client_submission_id' => $submission->id,
                        'file_name' => $file->getClientOriginalName(),
                        'file_path' => $path,
                        'file_type' => $file->getClientMimeType(),
                        'file_size' => $file->getSize(),
                    ]);
                }

                return $submission;
            });

            return response()->json([
                'message' => 'Pengajuan penerimaan barang berhasil dikirim.',
                'reference_number' => $submission->reference_number,
                'submission' => [
                    'id' => $submission->id,
                    'reference_number' => $submission->reference_number,
                    'submission_status' => $submission->submission_status,
                    'created_at' => $submission->created_at,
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
            $candidate = sprintf('CSR-%s-%s', $date, Str::upper(Str::random(8)));
            if (! ClientSubmission::where('reference_number', $candidate)->exists()) {
                return $candidate;
            }
        }

        throw new \RuntimeException('Gagal membuat nomor referensi pengajuan.');
    }
}
