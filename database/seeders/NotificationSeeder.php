<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class NotificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $userId = $this->resolveSeedUserId();
        if ($userId === null) {
            return;
        }

        $templates = $this->getTemplates();

        $templateIdsByCode = $this->seedTemplates($templates);

        $this->seedNotifications($templates, $templateIdsByCode, $userId);
    }

    /**
     * Seed notification_templates table from the instruction source data.
     *
     * @param  array<int, array<string, string>>  $templates
     * @return array<string, int> Map of template code to template ID
     */
    private function seedTemplates(array $templates): array
    {
        $now = Carbon::now();
        $records = [];

        foreach ($templates as $template) {
            $records[] = [
                'code' => $template['code'],
                'title_en' => $template['title_en'],
                'title_km' => $template['title_km'],
                'content_en' => $template['content_en'],
                'content_km' => $template['content_km'],
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::table('notification_templates')->upsert(
            $records,
            ['code'],
            ['title_en', 'title_km', 'content_en', 'content_km', 'updated_at']
        );

        return DB::table('notification_templates')
            ->whereIn('code', array_column($templates, 'code'))
            ->pluck('id', 'code')
            ->toArray();
    }

    /**
     * Seed notifications table with one notification per template for user_id = 1.
     *
     * @param  array<int, array<string, string>>  $templates
     * @param  array<string, int>  $templateIdsByCode
     */
    private function seedNotifications(array $templates, array $templateIdsByCode, int $userId): void
    {
        $now = Carbon::now();
        $notifications = [];
        $replacements = $this->mockReplacements();

        foreach ($templates as $template) {
            $templateId = $templateIdsByCode[$template['code']] ?? null;

            if (! $templateId) {
                continue;
            }

            $notifications[] = [
                'user_id' => $userId,
                'template_id' => $templateId,
                'title' => $this->renderTemplate($template['title_en'], $replacements),
                'content' => $this->renderTemplate($template['content_en'], $replacements),
                'type' => $this->notificationTypeForTemplate($template['code']),
                'link' => $this->linkForTemplate($template['code']),
                'is_read' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($notifications === []) {
            return;
        }

        DB::table('notifications')->upsert(
            $notifications,
            ['user_id', 'template_id'],
            ['title', 'content', 'type', 'is_read', 'updated_at']
        );
    }

    /**
     * @return array<int, array<string, string>>
     */
    private function getTemplates(): array
    {
        return [
            [
                'code' => 'order_placed',
                'title_en' => 'Order placed successfully',
                'title_km' => 'ការបញ្ជាទិញបានសម្រេចដោយជោគជ័យ',
                'content_en' => 'Your order {{order_id}} has been successfully placed.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} របស់អ្នកបានបញ្ចប់ដោយជោគជ័យ។',
            ],
            [
                'code' => 'order_confirmed',
                'title_en' => 'Order confirmed',
                'title_km' => 'ការបញ្ជាទិញត្រូវបានបញ្ជាក់',
                'content_en' => 'Your order {{order_id}} has been confirmed.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} របស់អ្នកត្រូវបានបញ្ជាក់។',
            ],
            [
                'code' => 'order_shipped',
                'title_en' => 'Order shipped',
                'title_km' => 'ការបញ្ជាទិញត្រូវបានដឹកជញ្ជូន',
                'content_en' => 'Order {{order_id}} has been handed over to the shipping carrier. Track you order now.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} ត្រូវបានប្រគល់ឱ្យក្រុមហ៊ុនដឹកជញ្ជូន។ សូមតាមដានការដឹកឥឡូវនេះ។',
            ],
            [
                'code' => 'order_delivered',
                'title_en' => 'Delivered successfully',
                'title_km' => 'ដឹកជញ្ជូនដល់ហើយ',
                'content_en' => 'Order {{order_id}} has been delivered. Please confirm receipt and leave a review.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} ត្រូវបានដឹកជញ្ជូនរួច។ សូមបញ្ជាក់ការទទួល និងទុកពិន្ទុ។',
            ],
            [
                'code' => 'order_cancellation_alert',
                'title_en' => 'Order cancellation alert',
                'title_km' => 'ការជូនដំណឹងអំពីការលុបបញ្ជាទិញ',
                'content_en' => 'Your order {{order_id}} is pending payment and will be cancelled if not completed by {{order_cancel_at}}.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} របស់អ្នកកំពុងរង់ចាំការទូទាត់ និងនឹងត្រូវលុបបើមិនបញ្ចប់មុន {{order_cancel_at}}។',
            ],
            [
                'code' => 'order_cancelled',
                'title_en' => 'Order cancelled',
                'title_km' => 'ការបញ្ជាទិញត្រូវបានលុប',
                'content_en' => 'Order {{order_id}} has been cancelled upon your request. Refund will be processed soon.',
                'content_km' => 'ការបញ្ជាទិញ {{order_id}} ត្រូវបានលុបតាមការស្នើសុំរបស់អ្នក។ ប្រាក់សងនឹងត្រូវដំណើរការជិតៗនេះ។',
            ],
            [
                'code' => 'payment_successful',
                'title_en' => 'Payment successful',
                'title_km' => 'ការទូទាត់ជោគជ័យ',
                'content_en' => 'Your payment for order {{order_id}} via {{payment_method}} has been completed.',
                'content_km' => 'ការទូទាត់សម្រាប់ការបញ្ជាទិញ {{order_id}} តាមរយៈ {{payment_method}} បានបញ្ចប់។',
            ],
            [
                'code' => 'payment_failed',
                'title_en' => 'Payment failed',
                'title_km' => 'ការទូទាត់បរាជ័យ',
                'content_en' => 'Your payment for order {{order_id}} via {{payment_method}} has failed. Please try again.',
                'content_km' => 'ការទូទាត់សម្រាប់ការបញ្ជាទិញ {{order_id}} តាមរយៈ {{payment_method}} បានបរាជ័យ។ សូមសាកល្បងម្តងទៀត។',
            ],
            [
                'code' => 'refund_request_approved',
                'title_en' => 'Refund request approved',
                'title_km' => 'សំណើសងប្រាក់ត្រូវបានអនុម័ត',
                'content_en' => 'Your refund request {{request_id}} has been approved. The amount {{amount}} should reflect in your account within {{bussiness_days}} business days. ',
                'content_km' => 'សំណើសងប្រាក់ {{request_id}} របស់អ្នកត្រូវបានអនុម័ត។ ចំនួនទឹកប្រាក់ {{amount}} នឹងបង្ហាញក្នុងគណនីរបស់អ្នកក្នុងរយៈពេល {{bussiness_days}} ថ្ងៃធ្វើការ។',
            ],
            [
                'code' => 'refund_request_rejected',
                'title_en' => 'Refund request rejected',
                'title_km' => 'សំណើសងប្រាក់ត្រូវបានបដិសេធ',
                'content_en' => 'Your refund request {{request_id}} for order {{order_id}} has been rejected. Based on our policy, no refund amount will be processed. Please contact support for more details.',
                'content_km' => 'សំណើសងប្រាក់ {{request_id}} សម្រាប់ការបញ្ជាទិញ {{order_id}} ត្រូវបានបដិសេធ។ យោងតាមគោលការណ៍របស់យើង មិនមានការសងប្រាក់ទេ។ សូមទាក់ទងផ្នែកជំនួយដើម្បីទទួលព័ត៌មានលម្អិត។',
            ],
            [
                'code' => 'refund_successfully_completed',
                'title_en' => 'Refund successfully completed',
                'title_km' => 'សងប្រាក់បានបញ្ចប់ដោយជោគជ័យ',
                'content_en' => 'The amount of {{amount}} has been successfully credited to your {{payment_method}} account.',
                'content_km' => 'ចំនួនទឹកប្រាក់ {{amount}} ត្រូវបានជោគជ័យក្នុងការបញ្ចូលទៅគណនី {{payment_method}} របស់អ្នក។',
            ],
            [
                'code' => 'refund_failed',
                'title_en' => 'Refund failed',
                'title_km' => 'សងប្រាក់បរាជ័យ',
                'content_en' => 'We were unable to process the amount of {{amount}} due to an issue with the payment method. Please update your details or contact our support team.',
                'content_km' => 'យើងមិនអាចដំណើរការចំនួនទឹកប្រាក់ {{amount}} បានទេ ដោយសារបញ្ហាជាមួយវិធីបង់ប្រាក់។ សូមធ្វើបច្ចុប្បន្នភាពព័ត៌មានឬទាក់ទងក្រុមជំនួយ។',
            ],
            [
                'code' => 'price_drop_alert',
                'title_en' => 'Price drop alert',
                'title_km' => 'ការជូនដំណឹងបញ្ចុះតម្លៃ',
                'content_en' => '{{product_name}} is now 20% off! Was {{product_old_price}}, now {{product_new_price}}.',
                'content_km' => '{{product_name}} កំពុងបញ្ចុះតម្លៃ 20%! តម្លៃពី {{product_old_price}} ទៅ {{product_new_price}}។',
            ],
            [
                'code' => 'flash_sale_starting_soon',
                'title_en' => 'Flash Sale starting soon!',
                'title_km' => 'លក់ផ្ទុះពេលវិកលជិតចាប់ផ្តើម!',
                'content_en' => "Flash Sale starts in 30 minutes. Don't miss out!",
                'content_km' => 'លក់ផ្ទុះពេលវិកលនឹងចាប់ផ្តើមក្នុងរយៈ 30 នាទី។ កុំឱ្យខកខាន!',
            ],
            [
                'code' => 'new_reply_to_your_review',
                'title_en' => 'New reply to your review',
                'title_km' => 'មានការឆ្លើយតបថ្មីលើការវាយតម្លៃរបស់អ្នក',
                'content_en' => '{{shop_name}} has replied to your review in {{product_name}}. Tap to see the response.',
                'content_km' => '{{shop_name}} បានឆ្លើយតបទៅនឹងការវាយតម្លៃរបស់អ្នកលើ {{product_name}}។ ចុចដើម្បីមើលការឆ្លើយ។',
            ],
            [
                'code' => 'account_verification_required',
                'title_en' => 'Account verification required',
                'title_km' => 'ត្រូវការបញ្ជាក់គណនី',
                'content_en' => 'Please verify your email/phone number to ensure account security.',
                'content_km' => 'សូមបញ្ជាក់អ៊ីមែល/លេខទូរស័ព្ទ ដើម្បីធានាសុវត្ថិភាពគណនី។',
            ],
            [
                'code' => 'password_changed',
                'title_en' => 'Password changed',
                'title_km' => 'ពាក្យសម្ងាត់ត្រូវបានផ្លាស់ប្តូរ',
                'content_en' => 'Your account password has been successfully updated.',
                'content_km' => 'ពាក្យសម្ងាត់គណនីរបស់អ្នកត្រូវបានអាប់ដេតដោយជោគជ័យ។',
            ],
            [
                'code' => 'system_maintenance_notice',
                'title_en' => 'System maintenance notice',
                'title_km' => 'ការជូនដំណឹងថែទាំប្រព័ន្ធ',
                'content_en' => 'Our system will undergo scheduled maintenance from {{start_time}} to {{end_time}}. Services may be temporarily unavailable.',
                'content_km' => 'ប្រព័ន្ធរបស់យើងនឹងធ្វើការថែទាំតាមកាលវិភាគពី {{start_time}} ដល់ {{end_time}}។ សេវាកម្មអាចមិនអាចប្រើបានបណ្តោះអាសន្ន។',
            ],
        ];
    }

    private function resolveSeedUserId(): ?int
    {
        $existingId = DB::table('users')->where('id', 1)->value('id');
        if ($existingId) {
            return (int) $existingId;
        }

        $email = 'notifications-seed@example.com';

        $existingEmailId = DB::table('users')->where('email', $email)->value('id');
        if ($existingEmailId) {
            return (int) $existingEmailId;
        }

        $now = Carbon::now();

        DB::table('users')->insert([
            'id' => 1,
            'name' => 'Notification Seed User',
            'email' => $email,
            'password' => Hash::make('password'),
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return 1;
    }

    private function renderTemplate(string $text, array $replacements): string
    {
        return strtr($text, $replacements);
    }

    private function linkForTemplate(string $code): string
    {
        if (str_starts_with($code, 'order_') || str_starts_with($code, 'payment_') || str_starts_with($code, 'refund_')) {
            return '/account/orders';
        }

        if ($code === 'price_drop_alert' || $code === 'flash_sale_starting_soon') {
            return '/products';
        }

        if ($code === 'new_reply_to_your_review') {
            return '/account/orders';
        }

        if ($code === 'account_verification_required' || $code === 'password_changed') {
            return '/account/settings';
        }

        return '/';
    }

    private function notificationTypeForTemplate(string $code): ?string
    {
        if (str_starts_with($code, 'order_') || str_starts_with($code, 'payment_') || str_starts_with($code, 'refund_')) {
            return 'order';
        }

        return null;
    }

    private function mockReplacements(): array
    {
        return [
            '{{order_id}}' => '#1234',
            '{{payment_method}}' => 'eMoney',
            '{{order_cancel_at}}' => 'Dec 01, 2025, 23:59',
            '{{request_id}}' => '#R-001',
            '{{amount}}' => '$25.00',
            '{{bussiness_days}}' => '3',
            '{{product_name}}' => 'AirPods 4',
            '{{product_old_price}}' => '$179.00',
            '{{product_new_price}}' => '$143.20',
            '{{shop_name}}' => 'McAfee Store',
            '{{start_time}}' => 'Dec 01, 2025, 00:00',
            '{{end_time}}' => 'Dec 01, 2025, 02:00',
        ];
    }
}
