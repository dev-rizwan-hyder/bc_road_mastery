<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Province;
use App\Models\Quiz;
use App\Models\User;
use App\Services\SubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CheckoutProvinceAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_defaults_to_users_province_and_lists_available_provinces(): void
    {
        $alberta = $this->province('AB', 'Alberta', 'alberta');
        $ontario = $this->province('ON', 'Ontario', 'ontario');
        $this->province('YT', 'Yukon', 'yukon');

        $user = User::factory()->create([
            'province_id' => $ontario->id,
        ]);

        $response = $this->actingAs($user)->get(route('subscribe.checkout', [
            'province' => 'canada',
            'plan' => '30-day-all-access',
        ]));

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('subscribe/checkout')
                ->where('province.slug', 'ontario')
                ->where('province.name', 'Ontario')
                ->has('availableProvinces', 2)
                ->where('availableProvinces.0.slug', $alberta->slug)
                ->where('availableProvinces.1.slug', $ontario->slug)
            );
    }

    public function test_checkout_rejects_all_provinces_scope(): void
    {
        $this->province('ON', 'Ontario', 'ontario');
        $user = User::factory()->create();
        $checkoutUrl = route('subscribe.checkout', [
            'province' => 'ontario',
            'plan' => '30-day-all-access',
        ]);

        $response = $this
            ->actingAs($user)
            ->from($checkoutUrl)
            ->post(route('subscribe.checkout.process', ['plan' => '30-day-all-access']), $this->checkoutData([
                'province' => 'canada',
            ]));

        $response
            ->assertRedirect($checkoutUrl)
            ->assertSessionHasErrors('province');
    }

    public function test_subscription_province_limits_premium_quiz_access(): void
    {
        $ontario = $this->province('ON', 'Ontario', 'ontario');
        $alberta = $this->province('AB', 'Alberta', 'alberta');
        $user = User::factory()->create();

        app(SubscriptionService::class)->createSubscription($user, '30-day-all-access', $ontario->id);

        $albertaCourse = Course::factory()->create(['province_id' => $alberta->id]);
        $albertaQuiz = Quiz::factory()->create([
            'course_id' => $albertaCourse->id,
            'access_level' => 'premium',
        ]);

        $response = $this->actingAs($user)->get(route('quiz.show', $albertaQuiz->id));

        $response->assertRedirect(route('dashboard'));
        $this->assertSame($ontario->id, $user->fresh()->province_id);
    }

    public function test_subscription_province_does_not_limit_free_quiz_access(): void
    {
        $ontario = $this->province('ON', 'Ontario', 'ontario');
        $alberta = $this->province('AB', 'Alberta', 'alberta');
        $user = User::factory()->create();

        app(SubscriptionService::class)->createSubscription($user, '30-day-all-access', $ontario->id);

        $albertaCourse = Course::factory()->create(['province_id' => $alberta->id]);
        $albertaQuiz = Quiz::factory()->create([
            'course_id' => $albertaCourse->id,
            'access_level' => 'free',
        ]);

        $response = $this->actingAs($user)->get(route('quiz.show', $albertaQuiz->id));

        $response->assertOk();
        $this->assertSame($ontario->id, $user->fresh()->province_id);
    }

    private function province(string $code, string $name, string $slug): Province
    {
        return Province::factory()->create([
            'code' => $code,
            'name' => $name,
            'slug' => $slug,
        ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function checkoutData(array $overrides = []): array
    {
        return array_merge([
            'province' => 'ontario',
            'contact_email' => 'student@example.com',
            'contact_phone' => '',
            'billing_full_name' => 'Student Driver',
            'billing_address_line_1' => '123 Test Street',
            'billing_address_line_2' => '',
            'billing_city' => 'Toronto',
            'billing_region' => 'ON',
            'billing_postal_code' => 'M5V 1A1',
            'agree_to_terms' => '1',
        ], $overrides);
    }
}
