<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClientSubmissionDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_submission_id',
        'file_name',
        'file_path',
        'file_type',
        'file_size',
        'description',
    ];

    protected $appends = ['file_url'];

    public function submission()
    {
        return $this->belongsTo(ClientSubmission::class, 'client_submission_id');
    }

    public function getFileUrlAttribute(): string
    {
        return asset('storage/' . $this->file_path);
    }
}
