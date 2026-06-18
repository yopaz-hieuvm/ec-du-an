<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeControllerTest extends TestCase
{
    public function test_home_page_returns_expected_inertia_payload(): void
    {
        $this->seed();

        $this->get(route('home'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->hasAll([
                    'meta',
                    'topCategories',
                    'featuredProducts',
                    'hotDealProducts',
                    'bestSellerProducts',
                    'topRatedProducts',
                    'flashSaleCampaign',
                    'flashSaleProducts',
                    'dealTabs',
                    'testimonials',
                ])
            );
    }
}
