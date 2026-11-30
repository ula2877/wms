<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('client_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 40)->unique();
            $table->string('client_name');
            $table->string('company_name')->nullable();
            $table->string('phone', 30);
            $table->string('email');
            $table->text('address');
            $table->string('pic_name')->nullable();

            // Snapshot data barang yang diisi Client (tanpa membuat Item/Job otomatis)
            $table->foreignId('item_id')->nullable()->constrained('items')->nullOnDelete();
            $table->string('item_name');
            $table->string('category')->nullable();
            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->string('serial_number')->nullable();
            $table->text('specifications')->nullable();
            $table->unsignedInteger('quantity')->default(1);

            // Informasi kerusakan
            $table->text('damage_description');
            $table->text('current_condition')->nullable();
            $table->text('previous_repair_history')->nullable();
            $table->text('additional_notes')->nullable();

            // Status pengajuan & tindak lanjut admin
            $table->string('submission_status', 30)->default('pending');
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('converted_job_id')->nullable()->constrained('jobs')->nullOnDelete();

            $table->timestamps();

            $table->index('submission_status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('client_submissions');
    }
};
