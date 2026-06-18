<?php

namespace App\Services\Home;

use Illuminate\Support\Facades\Vite;

class HomepageMetaService
{
    public function meta(): array
    {
        return [
            'title' => 'Metmall - ជួបប្រទៈផលិតផលបច្ចេកវិទ្យានិងជីវិតបច្ចុប្បន្នកំពុងពេញនិយម',
            'description' => 'ទិញសំភារៈបច្ចេកវិទ្យា គ្រឿងប្រើក្នុងផ្ទះ និងគ្រឿងបន្លាស់ថ្មីៗនៅ Metmall ជាមួយការបញ្ចុះតម្លៃ Flash Sale ការដឹកជញ្ជូនលឿន និងបទពិសោធន៍ទិញទំនិញទំនើប។',
            // 'image' => Vite::asset('resources/images/hero01.png'),
        ];
    }
}
