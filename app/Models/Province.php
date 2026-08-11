<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Province extends Model
{
    use HasFactory;

    // British Columbia is the only supported province
    public const PUBLIC_SLUGS = [
        'british-columbia',
    ];

    public const BC_CODE = 'BC';
    public const BC_SLUG = 'british-columbia';

    public const TAX_RATES = [
        'british-columbia' => ['rate' => 12.000, 'label' => 'GST/PST'],
    ];

    protected $fillable = ['code', 'name', 'slug', 'tax_rate', 'tax_label'];

    protected function casts(): array
    {
        return [
            'tax_rate' => 'decimal:3',
        ];
    }

    protected static function booted()
    {
        static::creating(function ($model) {
            if (empty($model->slug) && ! empty($model->name)) {
                $model->slug = Str::slug($model->name);
            }
        });
        static::updating(function ($model) {
            if (empty($model->slug) && ! empty($model->name)) {
                $model->slug = Str::slug($model->name);
            }
        });
    }

    public function courses()
    {
        return $this->hasMany(Course::class);
    }

    public function book()
    {
        return $this->hasOne(ProvinceBook::class);
    }

    public function scopePublicCatalog($query)
    {
        return $query->whereIn('slug', self::PUBLIC_SLUGS);
    }

    public static function isPublicSlug(?string $slug): bool
    {
        return in_array($slug, self::PUBLIC_SLUGS, true);
    }

    /**
     * Get the British Columbia province record.
     * For BC-only application, this is the single province in the system.
     */
    public static function britishColumbia(): ?self
    {
        return static::where('slug', self::BC_SLUG)->first();
    }

    /**
     * Get or create the British Columbia province record.
     */
    public static function ensureBritishColumbia(): self
    {
        return static::firstOrCreate(
            ['slug' => self::BC_SLUG],
            [
                'code' => self::BC_CODE,
                'name' => 'British Columbia',
                'tax_rate' => 12.000,
                'tax_label' => 'GST/PST',
            ]
        );
    }

    public function taxRate(): float
    {
        if ($this->tax_rate !== null) {
            return (float) $this->tax_rate;
        }

        return (float) (self::TAX_RATES[$this->slug]['rate'] ?? 0);
    }

    public function taxLabel(): string
    {
        if (filled($this->tax_label)) {
            return (string) $this->tax_label;
        }

        return (string) (self::TAX_RATES[$this->slug]['label'] ?? 'Tax');
    }
}
