<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProvinceBook extends Model
{
    use HasFactory;

    protected $fillable = [
        'province_id',
        'uploaded_by',
        'title',
        'file_path',
        'original_filename',
        'mime_type',
        'file_size',
        'cover_image_path',
        'cover_original_filename',
        'cover_mime_type',
        'cover_file_size',
        'cheatsheet_file_path',
        'cheatsheet_original_filename',
        'cheatsheet_mime_type',
        'cheatsheet_file_size',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'cover_file_size' => 'integer',
            'cheatsheet_file_size' => 'integer',
        ];
    }

    public function province()
    {
        return $this->belongsTo(Province::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
