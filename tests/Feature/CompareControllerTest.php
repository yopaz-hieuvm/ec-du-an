<?php

namespace Tests\Feature;

use App\Models\CompareList;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Tests\TestCase;

class CompareControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withMiddleware();
        $this->withoutMiddleware([\App\Http\Middleware\EncryptCookies::class]);
    }

    public function test_show_returns_ok(): void
    {
        $this->getJson('/api/compare')->assertSuccessful();
    }

    public function test_add_variant_returns_ok(): void
    {
        $variant = ProductVariant::factory()->create();

        $this->postJson('/api/compare/add/'.$variant->id)->assertSuccessful();
    }

    public function test_existing_compare_list_attaches_user_on_auth(): void
    {
        $list = CompareList::factory()->create(['user_id' => null]);
        $user = User::factory()->create();
        $request = Request::create('/api/compare', 'GET', [], ['compare_token' => $list->token]);
        $request->setUserResolver(fn () => $user);

        $controller = new class
        {
            use \App\Http\Controllers\Concerns\InteractsWithCompare;

            public function resolve(Request $request)
            {
                return $this->resolveCompareList($request);
            }
        };

        $resolved = $controller->resolve($request);

        $this->assertEquals($list->id, $resolved->id);
        $this->assertEquals($user->id, $resolved->user_id);
    }
}
