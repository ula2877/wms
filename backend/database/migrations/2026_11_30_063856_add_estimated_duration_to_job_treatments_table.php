<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('job_treatments', function (Blueprint $table) {
            $table->string('estimated_duration', 100)->nullable()->after('sequence');
        });
    }

    public function down(): void
    {
        Schema::table('job_treatments', function (Blueprint $table) {
            $table->dropColumn('estimated_duration');
        });
    }
};
