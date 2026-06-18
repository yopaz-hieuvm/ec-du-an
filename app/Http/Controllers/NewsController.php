<?php

namespace App\Http\Controllers;

use App\Http\Resources\PostCategoryResource;
use App\Http\Resources\PostDetailResource;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Models\PostCategory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NewsController extends Controller
{
    private function loadCategories()
    {
        return PostCategory::active()
            ->orderBy('sort_order')
            ->orderByDesc('updated_at')
            ->get();
    }

    private function loadTags(): array
    {
        return Post::active()
            ->pluck('tags')
            ->filter()
            ->flatMap(function ($tags) {
                return is_array($tags) ? $tags : [];
            })
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    public function index(Request $request)
    {
        $tag = $request->query('tag');
        $searchQuery = $request->query('q');
        $searchQuery = is_string($searchQuery) ? trim($searchQuery) : null;
        $latestPosts = Post::with('category')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->limit(3)
            ->get();
        $postsQuery = Post::with('category')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at');

        if (! empty($tag)) {
            $postsQuery->whereJsonContains('tags', $tag);
        }
        if (! empty($searchQuery)) {
            $postsQuery->where('name', 'like', '%'.$searchQuery.'%');
        }

        $posts = $postsQuery->paginate(12)->withQueryString();

        return Inertia::render('News/Index', [
            'posts' => PostResource::collection($posts),
            'latestPosts' => PostResource::collection($latestPosts)->resolve($request),
            'newsCategories' => PostCategoryResource::collection($this->loadCategories())->resolve($request),
            'tags' => $this->loadTags(),
            'selectedTag' => $tag,
            'searchQuery' => $searchQuery,
        ]);
    }

    public function category(Request $request, string $slug)
    {
        $tag = $request->query('tag');
        $searchQuery = $request->query('q');
        $searchQuery = is_string($searchQuery) ? trim($searchQuery) : null;
        $category = PostCategory::active()->where('slug', $slug)->firstOrFail();
        $latestPosts = Post::with('category')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->limit(3)
            ->get();
        $postsQuery = $category->posts()
            ->with('category')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at');

        if (! empty($tag)) {
            $postsQuery->whereJsonContains('tags', $tag);
        }
        if (! empty($searchQuery)) {
            $postsQuery->where('name', 'like', '%'.$searchQuery.'%');
        }

        $posts = $postsQuery->paginate(12)->withQueryString();

        return Inertia::render('News/Category', [
            'posts' => PostResource::collection($posts),
            'latestPosts' => PostResource::collection($latestPosts)->resolve($request),
            'newsCategories' => PostCategoryResource::collection($this->loadCategories())->resolve($request),
            'tags' => $this->loadTags(),
            'selectedCategory' => PostCategoryResource::make($category)->resolve($request),
            'selectedTag' => $tag,
            'searchQuery' => $searchQuery,
        ]);
    }

    public function show(Request $request, string $slug)
    {
        $post = Post::with('category')
            ->active()
            ->where('slug', $slug)
            ->firstOrFail();

        $latestPosts = Post::with('category')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->limit(3)
            ->get();

        $relatedPostsQuery = Post::with('category')
            ->active()
            ->where('id', '!=', $post->id)
            ->orderBy('sort_order')
            ->orderByDesc('created_at');

        if ($post->post_category_id) {
            $relatedPostsQuery->where('post_category_id', $post->post_category_id);
        }

        $relatedPosts = $relatedPostsQuery->limit(3)->get();

        return Inertia::render('News/Show', [
            'post' => PostDetailResource::make($post)->resolve($request),
            'newsCategories' => PostCategoryResource::collection($this->loadCategories())->resolve($request),
            'latestPosts' => PostResource::collection($latestPosts)->resolve($request),
            'relatedPosts' => PostResource::collection($relatedPosts)->resolve($request),
            'tags' => $this->loadTags(),
        ]);
    }
}
