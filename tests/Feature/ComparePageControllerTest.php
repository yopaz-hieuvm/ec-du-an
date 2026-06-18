<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ComparePageControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_compare_page_renders(): void
    {
        $this->get(route('compare.index'))->assertOk();
    }
}
