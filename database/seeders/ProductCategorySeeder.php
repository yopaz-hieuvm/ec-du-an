<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Computer & Laptop',
                'name_km' => 'កុំព្យូទ័រ និង ឡេបថប',
                'icon' => 'computer',
                'description' => 'Desktops, notebooks, and must-have computer accessories.',
                'description_km' => 'កុំព្យូទ័រលើតុ, សៀវភៅកំណត់ត្រា និងគ្រឿងបន្លាស់ដែលគួរតែមាន។',
                'image_url' => 'top-category/top-category-1.png',
                'children' => [
                    [
                        'name' => 'Laptops',
                        'name_km' => 'កុំព្យូទ័រយួរដៃ',
                        'icon' => 'laptop',
                        'description' => 'Portable machines for productivity, study, and gaming.',
                        'description_km' => 'ម៉ាស៊ីនចល័តសម្រាប់ផលិតភាព, ការសិក្សា និងហ្គេម។',
                        'children' => [
                            [
                                'name' => 'Gaming Laptops',
                                'name_km' => 'កុំព្យូទ័រសម្រាប់ហ្គេម',
                                'icon' => 'controller',
                                'description' => 'Flagship GPUs and high refresh rate displays.',
                                'description_km' => 'កាតប្រើបន្ទះខ្ពស់ និងអេក្រង់បង្ហាញល្បឿនខ្ពស់។',
                                'children' => [
                                    [
                                        'name' => 'Apex Performance',
                                        'name_km' => 'កម្រិតកំពូល',
                                        'icon' => 'sparkles',
                                        'description' => 'Top-tier chassis with advanced cooling.',
                                        'description_km' => 'ករណីថ្នាក់ខ្ពស់មានការទប់ទល់កំដៅ។',
                                    ],
                                    [
                                        'name' => 'Tournament Ready',
                                        'name_km' => 'រួចរាល់សម្រាប់ការប្រកួត',
                                        'icon' => 'trophy',
                                        'description' => 'Compact, agile builds certified for pro teams.',
                                        'description_km' => 'រចនាសម្ព័ន្ធតូចស្រាលសម្រាប់ក្រុមវិជ្ជាជីវៈ។',
                                    ],
                                ],
                            ],
                            [
                                'name' => 'Everyday Laptops',
                                'name_km' => 'កុំព្យូទ័រប្រើប្រាស់ប្រចាំថ្ងៃ',
                                'icon' => 'laptop',
                                'description' => 'Balanced power for study, work, and media.',
                                'description_km' => 'ថាមពលតំរូវការប្រចាំថ្ងៃសម្រាប់ការសិក្សា និងការងារ។',
                                'children' => [
                                    [
                                        'name' => 'Thin & Light',
                                        'name_km' => 'ស្ដើង និង ស្រាល',
                                        'icon' => 'rectangle-stack',
                                        'description' => 'Featherweight builds for commuters.',
                                        'description_km' => 'រចនាសម្ព័ន្ធស្រាលសម្រាប់អ្នកធ្វើដំណើរ។',
                                    ],
                                    [
                                        'name' => '2-in-1 Convertibles',
                                        'name_km' => '2-in-1 មានផ្លាស់ប្តូរ',
                                        'icon' => 'sparkles',
                                        'description' => 'Touchscreen hybrids that switch between laptop and tablet.',
                                        'description_km' => 'បន្ទះបញ្ចូលប៉ាដ់ដែលអាចប្តូររវាងកុំព្យូទ័រ និងថេប្លែត។',
                                    ],
                                ],
                            ],
                        ],
                    ],
                    [
                        'name' => 'Desktop PCs',
                        'name_km' => 'កុំព្យូទ័រលើតុ',
                        'icon' => 'pc-case',
                        'description' => 'Tower and mini PCs with performance for every workload.',
                        'description_km' => 'កុំព្យូទ័រលើតុ និងតូចដែលមានសមត្ថភាពសម្រាប់ការងារទាំងអស់។',
                    ],
                    [
                        'name' => 'Monitors',
                        'name_km' => 'អេក្រង់',
                        'icon' => 'rectangle-stack',
                        'description' => 'High-resolution screens for workstations and battle stations.',
                        'description_km' => 'អេក្រង់កម្រិតខ្ពស់សម្រាប់តុការងារ និងលំនៅកីឡា។',
                    ],
                    [
                        'name' => 'Gaming Gear',
                        'name_km' => 'ឧបករណ៍ហ្គេម',
                        'icon' => 'cursor-arrow-rays',
                        'description' => 'Peripherals, chairs, and accessories for competitive play.',
                        'description_km' => 'ឧបករណ៍សម្របសម្រួល, កៅអី និងគ្រឿងបន្លាស់សម្រាប់ការប្រកួត។',
                    ],
                ],
            ],
            [
                'name' => 'Electronics',
                'name_km' => 'ឧបករណ៍អេឡិចត្រូនិក',
                'icon' => 'bolt',
                'description' => 'Smart gadgets and home electronics for every lifestyle.',
                'description_km' => 'ឧបករណ៍ឆ្លាតវៃ និងអេឡិចត្រូនិចផ្ទះសម្រាប់ជីវិតគ្រប់ប្រភេទ។',
                'image_url' => 'top-category/top-category-2.png',
                'children' => [
                    [
                        'name' => 'Smart Home Devices',
                        'name_km' => 'ឧបករណ៍ផ្ទះឆ្លាត',
                        'icon' => 'light-bulb',
                        'description' => 'Voice assistants, security cameras, and connected tech.',
                        'description_km' => 'ជំនួយសម្លេង, កាមេរ៉ាសុវត្ថិភាព និងបច្ចេកវិទ្យាភ្ជាប់។',
                    ],
                    [
                        'name' => 'Audio & Video',
                        'name_km' => 'សំឡេង និងវីដេអូ',
                        'icon' => 'musical-note',
                        'description' => 'Speakers, headphones, projectors, and media players.',
                        'description_km' => 'ស្ប៉ីកខ, កាស, ម៉ាស៊ីនបង្ហាញ និងឧបករណ៍មេឌា។',
                    ],
                    [
                        'name' => 'Wearable Tech',
                        'name_km' => 'បច្ចេកវិទ្យាស្លាក់',
                        'icon' => 'sparkles',
                        'description' => 'Fitness bands, AR glasses, and health trackers.',
                        'description_km' => 'ខ្សែខួរក្បាលខ្លាំង, វ៉ែនតា AR និងឧបករណ៍តាមដានសុខភាព។',
                    ],
                    [
                        'name' => 'Drones & Action Cams',
                        'name_km' => 'ឌ្រូន និងកាមេរ៉ាអនុវត្ត',
                        'icon' => 'camera',
                        'description' => 'Capture adventures with drones, gimbals, and action cameras.',
                        'description_km' => 'ថតទស្សនៈជាមួយឌ្រូន, ហ្គីមបល និងកាមេរ៉ាអំពើ។',
                    ],
                ],
            ],
            [
                'name' => 'Gifts',
                'name_km' => 'អំណោយ',
                'icon' => 'gift',
                'description' => 'Thoughtful presents for birthdays, holidays, and milestones.',
                'description_km' => 'អំណោយមានន័យសម្រាប់ថ្ងៃកំណើត, ពិធី និងឱកាសធំៗ។',
                'image_url' => 'top-category/top-category-3.png',
                'children' => [
                    [
                        'name' => 'For Him',
                        'name_km' => 'សម្រាប់គាត់',
                        'icon' => 'user',
                        'description' => 'Trending picks he will truly appreciate.',
                        'description_km' => 'ជម្រើសពេញនិយមដែលគាត់នឹងរីករាយ។',
                    ],
                    [
                        'name' => 'For Her',
                        'name_km' => 'សម្រាប់នាង',
                        'icon' => 'user-circle',
                        'description' => 'Stylish, meaningful gifts curated for her.',
                        'description_km' => 'អំណោយទាន់សម័យ និងមានអត្ថន័យដែលរៀបចំសម្រាប់នាង។',
                    ],
                    [
                        'name' => 'Corporate Gifts',
                        'name_km' => 'អំណោយសហគ្រាស',
                        'icon' => 'building-office',
                        'description' => 'Premium gift sets for teams, clients, and partners.',
                        'description_km' => 'កញ្ចប់អំណោយថ្នាក់ខ្ពស់សម្រាប់ក្រុម, អតិថិជន និងដៃគូ។',
                    ],
                ],
            ],
            [
                'name' => 'Smartphones & Tablets',
                'name_km' => 'ស្មាតហ្វូន និង ថេប្លេត',
                'icon' => 'smartphone',
                'description' => 'Mobile devices and accessories to stay connected anywhere.',
                'description_km' => 'ឧបករណ៍ចល័ត និងគ្រឿងបន្លាស់ដើម្បីទំនាក់ទំនងគ្រប់កន្លែង។',
                'image_url' => 'top-category/top-category-4.png',
                'children' => [
                    [
                        'name' => 'Android Phones',
                        'name_km' => 'ទូរសព្ទ Android',
                        'icon' => 'device-phone-mobile',
                        'description' => 'Latest Android smartphones across every price point.',
                        'description_km' => 'ទូរសព្ទ Android ថ្មីៗនៅគ្រប់ជួរតំលៃ។',
                    ],
                    [
                        'name' => 'iPhones',
                        'name_km' => 'ទូរសព្ទ iPhone',
                        'icon' => 'device-phone-mobile',
                        'description' => 'Flagship iOS devices with industry-leading performance.',
                        'description_km' => 'ឧបករណ៍ iOS ដែលមានសមត្ថភាពខ្ពស់ក្នុងវិស័យ។',
                    ],
                    [
                        'name' => 'Tablets',
                        'name_km' => 'ថេប្លែត',
                        'icon' => 'tablet',
                        'description' => 'Lightweight tablets for entertainment and productivity.',
                        'description_km' => 'ថេប្លែតស្រាលសម្រាប់កំសាន្ត និងផលិតកម្ម។',
                    ],
                    [
                        'name' => 'Mobile Accessories',
                        'name_km' => 'គ្រឿងបន្លាស់ទូរសព្ទ',
                        'icon' => 'plug',
                        'description' => 'Cases, chargers, and gear to protect and power devices.',
                        'description_km' => 'ស្រោម, អ្នកបញ្ចូលថាមពល និងគ្រឿងបន្លាស់ដើម្បីការពារ និងផ្គត់ផ្គង់ថាមពល។',
                    ],
                ],
            ],
            [
                'name' => 'Cooking',
                'name_km' => 'ឧបករណ៍ចម្អិនអាហារ',
                'icon' => 'cook',
                'description' => 'Cookware, appliances, and gadgets that elevate every kitchen.',
                'description_km' => 'ឧបករណ៍ធ្វើម្ហូប, បរិក្ខារ និងឧបករណ៍ដែលធ្វើឱ្យផ្ទះបាយល្អឡើង។',
                'image_url' => 'top-category/top-category-5.png',
                'children' => [
                    [
                        'name' => 'Cookware Sets',
                        'name_km' => 'សំណុំឧបករណ៍ចំហុយ',
                        'icon' => 'pan',
                        'description' => 'Non-stick, stainless, and cast iron sets ready for any recipe.',
                        'description_km' => 'សំណុំឧបករណ៍មិនដាក់ជាប់, ស្ដេនឡេស និងដែកបង្កើតផ្សេងសម្រាប់ចំណីរាល់គ្រឿង។',
                    ],
                    [
                        'name' => 'Small Appliances',
                        'name_km' => 'គ្រឿងអេឡិចត្រូនិចតូច',
                        'icon' => 'blender',
                        'description' => 'Air fryers, blenders, and multicookers for fast meals.',
                        'description_km' => 'ម៉ាស៊ីនឆុងខ្យល់, ម៉ាស៊ីនរំអិល និងម៉ាស៊ីនចំអិនច្រើនសម្រាប់ម្ហូបរហ័ស។',
                    ],
                    [
                        'name' => 'Kitchen Tools',
                        'name_km' => 'ឧបករណ៍ផ្ទះបាយ',
                        'icon' => 'wrench-screwdriver',
                        'description' => 'Prep essentials, utensils, and knives for home chefs.',
                        'description_km' => 'ឧបករណ៍រៀបចំ, សម្ភារៈ និងកាំបិតសម្រាប់អ្នកធ្វើម្ហូបនៅផ្ទះ។',
                    ],
                ],
            ],
            [
                'name' => 'Camera & Photo',
                'name_km' => 'កាមេរ៉ា និង រូបថត',
                'icon' => 'camera',
                'description' => 'Professional cameras, lenses, and studio gear for creators.',
                'description_km' => 'កាមេរ៉ាជំនាញ, ស៊ុមកែប្រែ និងឧបករណ៍ស្ទូឌីយោសម្រាប់អ្នកបង្កើត។',
                'image_url' => 'top-category/top-category-6.png',
                'children' => [
                    [
                        'name' => 'DSLR Cameras',
                        'name_km' => 'កាមេរ៉ា DSLR',
                        'icon' => 'camera',
                        'description' => 'Reliable DSLR bodies with rugged performance.',
                        'description_km' => 'ខ្នងកាមេរ៉ា DSLR ដែលទុកចិត្តបាន។',
                    ],
                    [
                        'name' => 'Mirrorless Cameras',
                        'name_km' => 'កាមេរ៉ាផ្លែប្លូ',
                        'icon' => 'camera',
                        'description' => 'Compact cameras packed with cutting-edge autofocus.',
                        'description_km' => 'កាមេរ៉ាចំណុចតូចដែលមានអូតូហ្វូខុយបច្ចេកវិទ្យា។',
                    ],
                    [
                        'name' => 'Lenses',
                        'name_km' => 'ស៊ុមកែប្រែ',
                        'icon' => 'circle-stack',
                        'description' => 'Prime and zoom lenses tailored to every shooting style.',
                        'description_km' => 'ស៊ុមកែប្រែទំហំផ្សេងៗសម្រាប់ការថតគ្រប់ប្រភេទ។',
                    ],
                    [
                        'name' => 'Photo Accessories',
                        'name_km' => 'គ្រឿងបន្លាស់ថតរូប',
                        'icon' => 'adjustments-horizontal',
                        'description' => 'Tripods, bags, lighting, and editing essentials.',
                        'description_km' => 'ម៉ាស៊ីនឈរនៅលើ អាវយឺត និងឧបករណ៍កែសម្រួល។',
                    ],
                ],
            ],
            [
                'name' => 'TV & Home Appliances',
                'name_km' => 'ទូរទស្សន៍ និង ឧបករណ៍ប្រើប្រាស់ក្នុងផ្ទះ',
                'icon' => 'tv',
                'description' => 'Entertainment, climate, and cleaning solutions for modern homes.',
                'description_km' => 'ដំណោះស្រាយកំសាន្ត, ការត្រជាក់ និងការសម្អាតសម្រាប់ផ្ទះសម័យថ្មី។',
                'image_url' => 'top-category/top-category-5.png',
                'children' => [
                    [
                        'name' => 'Televisions',
                        'name_km' => 'ទូរទស្សន៍',
                        'icon' => 'tv',
                        'description' => '4K, OLED, and smart TVs in every size.',
                        'description_km' => 'ទូរទស្សន៍ 4K OLED និងឆ្លាតគ្រប់ទំហំ។',
                    ],
                    [
                        'name' => 'Home Audio',
                        'name_km' => 'សំឡេងផ្ទះ',
                        'icon' => 'speaker-wave',
                        'description' => 'Soundbars, surround systems, and wireless speakers.',
                        'description_km' => 'ស្ប៉ីកខព្រះ និងប្រព័ន្ធបង្ហាញសម្លេង និងស្ប៉ីកខឥតខ្សែ។',
                    ],
                    [
                        'name' => 'Air Conditioners',
                        'name_km' => 'ម៉ាស៊ីនត្រជាក់',
                        'icon' => 'cloud',
                        'description' => 'Energy-efficient cooling options for any room.',
                        'description_km' => 'ជម្រើសត្រជាក់ប្រើថាមពលទាបសម្រាប់បន្ទប់ណាមួយ។',
                    ],
                    [
                        'name' => 'Vacuum Cleaners',
                        'name_km' => 'ម៉ាស៊ីនធ្វើអនាម័យ',
                        'icon' => 'sparkles',
                        'description' => 'Robot, handheld, and upright vacuums for spotless floors.',
                        'description_km' => 'ម៉ាស៊ីនទ្វារសម្រាប់លុបពណ៌ ព្រមទាំងដៃ និងឈរសម្រាប់តំបន់ស្អាត។',
                    ],
                ],
            ],
            [
                'name' => 'Watches & Accessories',
                'name_km' => 'នាឡិកា និង គ្រឿងបន្ថែម',
                'icon' => 'watch',
                'description' => 'Timepieces and accessories to complete every look.',
                'description_km' => 'នាឡិកា និងគ្រឿងបន្លាស់ដើម្បីបញ្ចប់រូបរាងគ្រប់ស្ទីល។',
                'image_url' => 'top-category/top-category-5.png',
                'children' => [
                    [
                        'name' => 'Smart Watches',
                        'name_km' => 'នាឡិការឆ្លាត',
                        'icon' => 'watch',
                        'description' => 'Health tracking, notifications, and payments on your wrist.',
                        'description_km' => 'តាមដានសុខភាព ផ្ញើសារ និងទូទាត់លើដៃ។',
                    ],
                    [
                        'name' => 'Luxury Watches',
                        'name_km' => 'នាឡិកាថ្នាក់ខ្ពស់',
                        'icon' => 'sparkles',
                        'description' => 'Premium mechanical and automatic timepieces.',
                        'description_km' => 'នាឡិកាស្វ័យប្រវត្តិ និងដែកសម្រាប់ចាស់ៗ។',
                    ],
                    [
                        'name' => 'Watch Bands',
                        'name_km' => 'ខ្សែពាក់នាឡិកា',
                        'icon' => 'link',
                        'description' => 'Leather, metal, and sport bands to swap styles fast.',
                        'description_km' => 'ខ្សែស្បែក, ដែក និងកីឡាសម្រាប់ប្ដូរស្ទីលអោយរហ័ស។',
                    ],
                ],
            ],
            [
                'name' => 'Sports',
                'name_km' => 'កីឡា',
                'icon' => 'sport',
                'description' => 'Gear, apparel, and nutrition for every athlete.',
                'description_km' => 'ឧបករណ៍, ខោអាវ និងអាហាររូបត្ថម្ភសម្រាប់អ្នកកីឡា។',
                'image_url' => 'top-category/top-category-5.png',
                'children' => [
                    [
                        'name' => 'Fitness Equipment',
                        'name_km' => 'ឧបករណ៍ហាត់ប្រាណ',
                        'icon' => 'heart',
                        'description' => 'Home gyms, treadmills, and strength training gear.',
                        'description_km' => 'ហាត់ប្រាណក្នុងផ្ទះ ម៉ាស៊ីនដើរ និងឧបករណ៍បណ្តុះកម្លាំង។',
                    ],
                    [
                        'name' => 'Outdoor Gear',
                        'name_km' => 'ឧបករណ៍ក្រៅផ្ទះ',
                        'icon' => 'mountain',
                        'description' => 'Tents, backpacks, and equipment for the great outdoors.',
                        'description_km' => 'តង់, កាបូប និងឧបករណ៍សម្រាប់កន្លែងក្រៅផ្ទះ។',
                    ],
                    [
                        'name' => 'Team Sports',
                        'name_km' => 'កីឡាក្រុម',
                        'icon' => 'user-group',
                        'description' => 'Balls, protective gear, and uniforms for every squad.',
                        'description_km' => 'បាល់, គ្រឿងការពារ និងឯកសារសម្រាប់ក្រុមទាំងអស់។',
                    ],
                ],
            ],
            [
                'name' => 'Health & Beauty',
                'name_km' => 'សុខភាព និង សម្រស់',
                'icon' => 'health',
                'description' => 'Self-care essentials for wellness, grooming, and glow.',
                'description_km' => 'គ្រឿងថែទាំខ្លួនឯងសម្រាប់សុខភាព, ការតុបតែង និងស្បែកភ្លឺ។',
                'image_url' => 'top-category/top-category-5.png',
                'children' => [
                    [
                        'name' => 'Skincare',
                        'name_km' => 'ការថែរក្សាស្បែក',
                        'icon' => 'sparkles',
                        'description' => 'Serums, moisturizers, and treatments for radiant skin.',
                        'description_km' => 'សេរូម, ក្រអូប និងការព្យាបាលស្បែកភ្លឺ។',
                    ],
                    [
                        'name' => 'Hair Care',
                        'name_km' => 'ថែទាំសក់',
                        'icon' => 'scissors',
                        'description' => 'Shampoos, conditioners, and styling tools.',
                        'description_km' => 'សាប៊ូ, រ៉ឺត និងឧបករណ៍សម្រាប់លាបសក់។',
                    ],
                    [
                        'name' => 'Personal Care Devices',
                        'name_km' => 'ឧបករណ៍ថែរក្សាផ្ទាល់ខ្លួន',
                        'icon' => 'bolt',
                        'description' => 'Massage guns, shavers, and at-home spa devices.',
                        'description_km' => 'កាំភ្លើងម៉ាស្សា, ក្រចក និងឧបករណ៍ស្បូននៅផ្ទះ។',
                    ],
                ],
            ],
        ];

        DB::transaction(function () use ($categories): void {
            Category::query()->delete();

            foreach ($categories as $index => $category) {
                $category['display_order'] = $index;
                $this->createCategoryWithChildren($category);
            }
        });
    }

    private function createCategoryWithChildren(array $data, ?Category $parent = null): Category
    {
        $children = $data['children'] ?? [];
        foreach ($children as $index => &$child) {
            $child['display_order'] = $child['display_order'] ?? $index;
        }
        unset($child);
        unset($data['children']);

        $data = $this->applyDefaults($data, $parent);

        if ($parent) {
            $parent->refresh();
            $category = $parent->children()->create($data);
        } else {
            $category = Category::create($data);
        }

        $category->refresh();

        foreach ($children as $child) {
            $this->createCategoryWithChildren($child, $category);
        }

        return $category;
    }

    private function applyDefaults(array $data, ?Category $parent = null): array
    {
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);
        $data['image_url'] = $data['image_url'] ?? '';
        ($data['description'] ?? null);
        $data['meta_title'] = $data['meta_title'] ?? $data['name'];
        $data['meta_title_km'] =
            $data['meta_title_km'] ?? $data['meta_title'];
        $data['meta_description'] =
            $data['meta_description'] ??
            ($data['description'] ?? null);
        $data['meta_description_km'] =
            $data['meta_description_km'] ??
            ($data['meta_description'] ?? null);
        $data['is_active'] = $data['is_active'] ?? true;
        $data['is_featured'] = $data['is_featured'] ?? (! $parent ? true : false);
        $data['display_order'] = $data['display_order'] ?? 0;
        $data['price_ranges'] =
            $data['price_ranges'] ?? config('filters.price.options', []);

        return $data;
    }
}
