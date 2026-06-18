<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Contracts\Auth\Authenticatable;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AccountControllerTest extends TestCase
{
    private Authenticatable $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_overview_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.overview'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Overview'));
    }

    public function test_orders_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.orders'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Orders'));
    }

    public function test_notifications_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.notifications'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Notifications'));
    }

    public function test_order_details_page_renders(): void
    {
        $orderCode = 'ORD-123';

        $this->actingAs($this->user)
            ->get(route('account.orders.show', ['order' => $orderCode]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Account/OrderDetails')
                ->where('orderCode', $orderCode));
    }

    public function test_addresses_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.addresses'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Addresses'));
    }

    public function test_payments_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.payments'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Payments'));
    }

    public function test_settings_page_renders(): void
    {
        $this->actingAs($this->user)
            ->get(route('account.settings'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Account/Settings'));
    }
}
