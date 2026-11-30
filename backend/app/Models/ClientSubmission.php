<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClientSubmission extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_ACCEPTED = 'accepted';
    public const STATUS_REJECTED = 'rejected';

    public const STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_ACCEPTED,
        self::STATUS_REJECTED,
    ];

    protected $fillable = [
        'reference_number',
        'client_name',
        'company_name',
        'phone',
        'email',
        'address',
        'pic_name',
        'item_id',
        'item_name',
        'category',
        'brand',
        'model',
        'serial_number',
        'specifications',
        'quantity',
        'damage_description',
        'current_condition',
        'previous_repair_history',
        'additional_notes',
        'submission_status',
        'admin_notes',
        'reviewed_by',
        'reviewed_at',
        'converted_job_id',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
        'quantity' => 'integer',
    ];

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    public function documents()
    {
        return $this->hasMany(ClientSubmissionDocument::class)->latest();
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function convertedJob()
    {
        return $this->belongsTo(Job::class, 'converted_job_id');
    }
}
