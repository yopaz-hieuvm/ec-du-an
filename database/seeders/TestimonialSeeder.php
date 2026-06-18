<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $khmerTestimonials = [
            [
                'name' => 'សុផល្លា ហុង',
                'image_url' => 'testimonials/testimonials-1.jpg',
                'content' => 'ការសហការនៅក្នុងភ្នំពេញបានផ្តល់ឱកាសដ៏អស្ចារ្យ និងបណ្តាលឱ្យមានសេវាកម្មគ្រប់គ្រាន់ទាំងស្ទើរនិងរក្សាគុណភាពបានជាប្រចាំ។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 1,
            ],
            [
                'name' => 'សួរ៤១ លីវ',
                'image_url' => 'testimonials/testimonials-2.jpg',
                'content' => 'ការទំនាក់ទំនងជាភាសាខ្មែរ បានធ្វើឱ្យហាងរបស់យើងចាប់ផ្តើមយ៉ាងលឿន ហើយគ្រឿងសង្ហារិមបានដាក់ជាលក្ខណៈវិជ្ជាជីវៈ។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 2,
            ],
            [
                'name' => 'អ្នកនាង ម៉ាលី',
                'image_url' => 'testimonials/testimonials-3.jpg',
                'content' => 'ការប្តេជ្ញារបស់ក្រុមឆ្លើយឆាប់ថ្មីបានខ្ពស់ពិតណាស់ ត្រូវបានក្រុមបច្ចេកទេសគាំទ្រថ្មីៗពេញមួយកាលពេល។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 3,
            ],
            [
                'name' => 'ខេម ជីវ',
                'image_url' => 'testimonials/testimonials-4.jpg',
                'content' => 'ការកសាងយុទ្ធសាស្រ្តផ្លាស់ប្តូរនៃផលិតផលធ្វើឱ្យទំនិញលក់បានលឿនជាងមុននិងម្ចាស់ហាងមានចំណូលបន្ថែម។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 4,
            ],
            [
                'name' => 'យីវ អ៊ិត',
                'image_url' => 'testimonials/testimonials-5.jpg',
                'content' => 'ពេលវេលាទទួលបានដំណើរការសេវាកម្មរហ័ស និងការផ្តល់ដំបូន្មានលម្អិតតែម្ដង។',
                'rating' => 4,
                'language' => 'km-KH',
                'sort_order' => 5,
            ],
            [
                'name' => 'ពេញ រឹទ្ធិ',
                'image_url' => 'testimonials/testimonials-1.jpg',
                'content' => 'អ្នកគ្រប់គ្រងគេហទំព័រនឹងពិនិត្យគំរូនិងកែប្រែសម្រាប់ការផ្សព្វផ្សាយយ៉ាងអចិន្រ្តៃយ៍។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 6,
            ],
            [
                'name' => 'ឯណា ម៉ី',
                'image_url' => 'testimonials/testimonials-2.jpg',
                'content' => 'ការរៀបចំទីតាំងហាងបន្ថែមបានធ្វើឱ្យទំនិញមានឆន្ទៈឲ្យអតិថិជនពេញចិត្ត។',
                'rating' => 4,
                'language' => 'km-KH',
                'sort_order' => 7,
            ],
            [
                'name' => 'ក្ដី សាន់',
                'image_url' => 'testimonials/testimonials-3.jpg',
                'content' => 'អ្នកជំនាញបច្ចេកវិទ្យាបានចេះដឹងមុខរបរយ៉ាងនឹង និងកាត់បន្ថយកំរិតការខកខាន។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 8,
            ],
            [
                'name' => 'កាយ មុន្នី',
                'image_url' => 'testimonials/testimonials-4.jpg',
                'content' => 'សេវាកម្មការហៅសម្រាប់ប្រព័ន្ធទូរស័ព្ទលក់បានគោរពលក្ខណៈទំហំខ្នាតរួចរាល់។',
                'rating' => 5,
                'language' => 'km-KH',
                'sort_order' => 9,
            ],
            [
                'name' => 'ឌីណា គីម',
                'image_url' => 'testimonials/testimonials-5.jpg',
                'content' => 'ខ្ញុំសប្បាយចិត្តណាស់ដែលមានការសហការមកពីក្រុមការងារណែនាំល្អប្រសើរ។',
                'rating' => 4,
                'language' => 'km-KH',
                'sort_order' => 10,
            ],
        ];

        $englishTestimonials = [
            [
                'name' => 'Michael Brown',
                'image_url' => 'testimonials/testimonials-1.jpg',
                'content' => 'The logistics team nailed every milestone and kept our international buyers informed through each phase.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 11,
            ],
            [
                'name' => 'Emily Carter',
                'image_url' => 'testimonials/testimonials-2.jpg',
                'content' => 'Our store conversion improved thanks to the product storytelling and fast delivery setup.',
                'rating' => 4,
                'language' => 'en-US',
                'sort_order' => 12,
            ],
            [
                'name' => 'Noah Patel',
                'image_url' => 'testimonials/testimonials-3.jpg',
                'content' => 'The bilingual support team answered every query within minutes, which really calmed our international buyers.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 13,
            ],
            [
                'name' => 'Olivia Reyes',
                'image_url' => 'testimonials/testimonials-4.jpg',
                'content' => 'Inventory sync, marketing collateral, and onboarding were all executed with polish and speed.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 14,
            ],
            [
                'name' => 'Liam Anderson',
                'image_url' => 'testimonials/testimonials-5.jpg',
                'content' => 'Our brand messaging now feels cohesive across social platforms and in-store kiosks.',
                'rating' => 4,
                'language' => 'en-US',
                'sort_order' => 15,
            ],
            [
                'name' => 'Isabella Morris',
                'image_url' => 'testimonials/testimonials-1.jpg',
                'content' => 'Customer care kept us looped in with weekly metrics dashboards that were easy to digest.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 16,
            ],
            [
                'name' => 'Ethan Turner',
                'image_url' => 'testimonials/testimonials-2.jpg',
                'content' => 'Fulfillment promises were honored early, which let us advertise faster than planned.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 17,
            ],
            [
                'name' => 'Sophia Kim',
                'image_url' => 'testimonials/testimonials-3.jpg',
                'content' => 'Data-driven A/B tests guided every creative iteration and paid dividends within weeks.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 18,
            ],
            [
                'name' => 'Mason Clark',
                'image_url' => 'testimonials/testimonials-4.jpg',
                'content' => 'We finally have a partner that understands Southeast Asian customs and timelines.',
                'rating' => 4,
                'language' => 'en-US',
                'sort_order' => 19,
            ],
            [
                'name' => 'Ava Lewis',
                'image_url' => 'testimonials/testimonials-5.jpg',
                'content' => 'Every rollout came with clear documentation, so onboarding new staff took days instead of weeks.',
                'rating' => 5,
                'language' => 'en-US',
                'sort_order' => 20,
            ],
        ];

        foreach (array_merge($khmerTestimonials, $englishTestimonials) as $data) {
            Testimonial::updateOrCreate(
                [
                    'name' => $data['name'],
                    'language' => $data['language'],
                ],
                $data,
            );
        }
    }
}
