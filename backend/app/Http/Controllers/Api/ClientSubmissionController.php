<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClientSubmission;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ClientSubmissionController extends Controller
{
    public function index(Request $request)
    {
        $query = ClientSubmission::with([
            'documents',
            'item',
            'reviewer:id,name',
            'convertedJob:id,job_number,status',
        ])->withCount('documents');

        if ($request->filled('status')) {
            $query->where('submission_status', $request->status);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('reference_number', 'like', "%{$search}%")
                    ->orWhere('client_name', 'like', "%{$search}%")
                    ->orWhere('company_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('item_name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%");
            });
        }

        $submissions = $query->latest()->get();

        return response()->json($submissions);
    }

    public function show($id)
    {
        $submission = ClientSubmission::with([
            'documents',
            'item',
            'reviewer:id,name,email',
            'convertedJob:id,job_number,status',
        ])->findOrFail($id);

        return response()->json($submission);
    }

    public function update(Request $request, $id)
    {
        $submission = ClientSubmission::with('item')->findOrFail($id);

        $validated = $request->validate([
            'submission_status' => ['sometimes', 'required', Rule::in(ClientSubmission::STATUSES)],
            'admin_notes' => 'nullable|string|max:5000',
        ]);

        $submission = DB::transaction(function () use ($request, $submission, $validated) {
            $payload = [];
            $targetStatus = $validated['submission_status'] ?? $submission->submission_status;

            if (array_key_exists('admin_notes', $validated)) {
                $payload['admin_notes'] = $validated['admin_notes'];
            }

            if (array_key_exists('submission_status', $validated)) {
                $payload['submission_status'] = $targetStatus;
                $payload['reviewed_by'] = $request->user()->id;
                $payload['reviewed_at'] = now();

                // Saat admin menerima pengajuan, pastikan data barang masuk ke Data Barang (items)
                // tanpa duplikasi yang tidak perlu.
                if ($targetStatus === ClientSubmission::STATUS_ACCEPTED) {
                    $payload['item_id'] = $this->resolveOrCreateItem($submission);
                }
            }

            $submission->update($payload);

            return $submission;
        });

        $submission->load([
            'documents',
            'item',
            'reviewer:id,name,email',
            'convertedJob:id,job_number,status',
        ]);

        return response()->json([
            'message' => 'Pengajuan berhasil diperbarui.',
            'submission' => $submission,
        ]);
    }

    private function resolveOrCreateItem(ClientSubmission $submission): int
    {
        if ($submission->item_id && Item::whereKey($submission->item_id)->exists()) {
            return (int) $submission->item_id;
        }

        $serial = trim((string) $submission->serial_number);
        if ($serial !== '') {
            $existingBySerial = Item::whereRaw('LOWER(serial_number) = ?', [mb_strtolower($serial)])->first();
            if ($existingBySerial) {
                return (int) $existingBySerial->id;
            }
        }

        $item = Item::create([
            'item_code' => $this->generateItemCode(),
            'item_name' => $submission->item_name,
            'brand' => $submission->brand,
            'model' => $submission->model,
            'serial_number' => $submission->serial_number,
            'description' => $submission->specifications ?: null,
        ]);

        return (int) $item->id;
    }

    private function generateItemCode(): string
    {
        $year = now()->year;
        $prefix = 'ITM-' . $year . '-';

        $latestCode = Item::where('item_code', 'like', $prefix . '%')
            ->orderByDesc('item_code')
            ->value('item_code');

        $next = 1;
        if ($latestCode && preg_match('/(\d+)$/', $latestCode, $m)) {
            $next = ((int) $m[1]) + 1;
        }

        do {
            $code = sprintf('ITM-%s-%03d', $year, $next);
            $exists = Item::where('item_code', $code)->exists();
            $next++;
        } while ($exists);

        return $code;
    }
}
