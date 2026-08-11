<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'province_id',
        'amount',
        'subtotal_amount',
        'tax_amount',
        'tax_rate',
        'tax_label',
        'currency',
        'gateway',
        'reference',
        'status',
        'plan_handle',
        'plan_name',
        'billing_period',
        'province_name',
        'contact_email',
        'contact_phone',
        'shipping_full_name',
        'shipping_address_line_1',
        'shipping_address_line_2',
        'shipping_city',
        'shipping_region',
        'shipping_postal_code',
        'shipping_country',
        'billing_same_as_shipping',
        'billing_full_name',
        'billing_address_line_1',
        'billing_address_line_2',
        'billing_city',
        'billing_region',
        'billing_postal_code',
        'billing_country',
        'payment_link_url',
        'access_expires_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'subtotal_amount' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'tax_rate' => 'decimal:3',
            'billing_same_as_shipping' => 'boolean',
            'access_expires_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function province()
    {
        return $this->belongsTo(Province::class);
    }
}
