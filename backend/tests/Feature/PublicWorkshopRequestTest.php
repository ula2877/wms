<?php

namespace Tests\Feature;

use App\Models\WorkshopRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicWorkshopRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_user_can_submit_workshop_request_with_multiple_job_areas_and_documents(): void
    {
        Storage::fake('public');

        $response = $this->post('/api/public/workshop-requests', [
            'nama' => 'Budi Santoso',
            'area' => 'Quarry',
            'divisi' => 'Mechanical',
            'hac' => 'HAC-001',
            'no_notifikasi' => 'NOTIF-2026-001',
            'issue' => 'Pompa hidrolik bocor pada seal utama.',
            'status' => 'Urgent',
            'to_be_planned' => '2026-12-10',
            'job_area_workshop' => ['Machining', 'Welding'],
            'remark' => 'Perlu pengecekan segera',
            'documents' => [
                UploadedFile::fake()->create('laporan.pdf', 100, 'application/pdf'),
                UploadedFile::fake()->image('foto.jpg'),
            ],
        ], ['Accept' => 'application/json']);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'reference_number',
                'workshop_request' => ['id', 'reference_number', 'created_at'],
            ]);

        $record = WorkshopRequest::first();
        $this->assertNotNull($record);
        $this->assertSame(['Machining', 'Welding'], $record->job_area_workshop);
        $this->assertCount(2, $record->documents);
    }

    public function test_user_can_select_all_job_areas_and_remark_documents_are_optional(): void
    {
        $response = $this->post('/api/public/workshop-requests', [
            'nama' => 'Andi Wijaya',
            'area' => 'Crusher',
            'divisi' => 'Electrical',
            'hac' => 'HAC-002',
            'no_notifikasi' => 'NOTIF-2026-002',
            'issue' => 'Sensor conveyor error.',
            'status' => 'To Be Plant',
            'to_be_planned' => '2026-12-15',
            'job_area_workshop' => ['Machining', 'Assembly', 'Welding'],
        ], ['Accept' => 'application/json']);

        $response->assertStatus(201);

        $record = WorkshopRequest::first();
        $this->assertSame(['Machining', 'Assembly', 'Welding'], $record->job_area_workshop);

        $failResponse = $this->post('/api/public/workshop-requests', [
            'nama' => 'Test',
            'job_area_workshop' => [],
        ], ['Accept' => 'application/json']);

        $failResponse->assertStatus(422)
            ->assertJsonValidationErrors([
                'area',
                'divisi',
                'hac',
                'no_notifikasi',
                'issue',
                'status',
                'to_be_planned',
                'job_area_workshop',
            ]);
    }
}
