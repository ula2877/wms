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
        Schema::create('workshop_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 40)->unique();
            $table->string('nama');
            $table->string('area', 100);
            $table->string('divisi', 50);
            $table->string('hac');
            $table->string('no_notifikasi');
            $table->text('issue');
            $table->string('status', 50);
            $table->date('to_be_planned');
            $table->string('job_area_workshop', 50);
            $table->text('remark')->nullable();
            $table->timestamps();

            $table->index('area');
            $table->index('divisi');
            $table->index('status');
            $table->index('job_area_workshop');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('workshop_requests');
    }
};
