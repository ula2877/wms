<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkshopRequestDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'workshop_request_id',
        'file_name',
        'file_path',
        'file_type',
        'file_size',
    ];

    protected $appends = ['file_url'];

    public function workshopRequest()
    {
        return $this->belongsTo(WorkshopRequest::class, 'workshop_request_id');
    }

    public function getFileUrlAttribute(): string
    {
        return asset('storage/' . $this->file_path);
    }
}
