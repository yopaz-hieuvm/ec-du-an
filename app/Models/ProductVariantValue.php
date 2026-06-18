<?php

/**
 * Model: pivot linking product variants to attribute values.
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

class ProductVariantValue extends Pivot
{
    use HasFactory;

    protected $table = 'product_variant_values';

    /**
     * Pivot rows do not track timestamps.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * Pivot uses an auto-incrementing primary key.
     *
     * @var bool
     */
    public $incrementing = true;

    /**
     * Mass assignable attributes.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'product_variant_id',
        'product_attribute_value_id',
    ];

    /**
     * Pivot belongs to a product variant.
     */
    public function productVariant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }

    /**
     * Pivot belongs to a product attribute value.
     */
    public function attributeValue(): BelongsTo
    {
        return $this->belongsTo(ProductAttributeValue::class, 'product_attribute_value_id');
    }
}
