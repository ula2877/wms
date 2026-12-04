<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkshopRequest extends Model
{
    use HasFactory;

    public const AREAS = [
        'Quarry',
        'Crusher',
        'RMK Nar 1',
        'RMK Nar 2',
        'FM Nar 1',
        'FM Nar 2',
        'Bag Plant',
        'AFR',
        'Hydraulic & Pneumatic',
        'Civil',
        'Utility Workshop',
    ];

    public const DIVISIONS = [
        'Mechanical',
        'Electrical',
    ];

    public const STATUSES = [
        'Urgent',
        'To Be Plant',
        'Spare',
    ];

    public const JOB_AREAS = [
        'Machining',
        'Assembly',
        'Welding',
    ];

    protected $fillable = [
        'reference_number',
        'nama',
        'area',
        'divisi',
        'hac',
        'no_notifikasi',
        'issue',
        'status',
        'to_be_planned',
        'job_area_workshop',
        'remark',
    ];

    protected $casts = [
        'to_be_planned' => 'date:Y-m-d',
        'job_area_workshop' => 'array',
    ];

    public function documents()
    {
        return $this->hasMany(WorkshopRequestDocument::class)->latest();
    }
}
