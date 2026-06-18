<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Kalnoy\Nestedset\NodeTrait;

class Category extends Model
{
    use HasFactory;
    use NodeTrait;

    /**
     * Explicit table to retain backward compatibility with legacy naming.
     *
     * @var string
     */
    protected $table = 'categories';

    protected $fillable = [
        'name',
        'name_km',
        'slug',
        'icon',
        'image_url',
        'description',
        'description_km',
        'meta_title',
        'meta_title_km',
        'meta_description',
        'meta_description_km',
        'is_active',
        'is_featured',
        'display_order',
        'parent_id',
        'price_ranges',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
        'price_ranges' => 'array',
    ];

    public function products()
    {
        return $this->belongsToMany(Product::class, 'product_categories')
            ->withPivot('is_primary');
    }

    /**
     * Scope root categories for convenience.
     */
    public function scopeRoots(Builder $query): Builder
    {
        return $query->whereIsRoot();
    }

    /**
     * Generate the public catalog URL for the category.
     */
    public function getUrlAttribute(): string
    {
        return route('products.index', [
            'slug' => $this->slug,
            'id' => $this->id,
        ]);
    }
}
