<?php

$stripeMode = strtolower((string) (env('STRIPE_MODE') ?: (env('APP_ENV') === 'production' ? 'live' : 'test')));
$useLiveStripeKeys = in_array($stripeMode, ['live', 'production'], true);

$liveStripeKey = env('STRIPE_LIVE_KEY')
    ?: env('STRIPE_LIVE_PUBLIC_KEY')
    ?: env('STRIPE_LIVE_PUBLISHABLE_KEY');
$testStripeKey = env('STRIPE_TEST_KEY')
    ?: env('STRIPE_TEST_PUBLIC_KEY')
    ?: env('STRIPE_TEST_PUBLISHABLE_KEY');
$modeStripeKey = $useLiveStripeKeys ? ($liveStripeKey ?: $testStripeKey) : ($testStripeKey ?: $liveStripeKey);

$liveStripeSecret = env('STRIPE_LIVE_SECRET')
    ?: env('STRIPE_LIVE_SECRET_KEY');
$testStripeSecret = env('STRIPE_TEST_SECRET')
    ?: env('STRIPE_TEST_SECRET_KEY');
$modeStripeSecret = $useLiveStripeKeys ? ($liveStripeSecret ?: $testStripeSecret) : ($testStripeSecret ?: $liveStripeSecret);

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'stripe' => [
        'key' => env('STRIPE_KEY')
            ?: env('STRIPE_PUBLIC_KEY')
            ?: env('STRIPE_PUBLISHABLE_KEY')
            ?: $modeStripeKey,
        'secret' => env('STRIPE_SECRET')
            ?: env('STRIPE_SECRET_KEY')
            ?: $modeStripeSecret,
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
        'payment_links' => [
            '7-day-express' => env('STRIPE_PAYMENT_LINK_7_DAY_EXPRESS'),
            '30-day-all-access' => env('STRIPE_PAYMENT_LINK_30_DAY_ALL_ACCESS')
                ?: env('STRIPE_PAYMENT_LINK_30_DAY_ACCESS'),
            '1-year-all-access' => env('STRIPE_PAYMENT_LINK_1_YEAR_ALL_ACCESS'),
            'lifetime-unlimited' => env('STRIPE_PAYMENT_LINK_LIFETIME_UNLIMITED')
                ?: env('STRIPE_PAYMENT_LINK_LIFETIME'),
        ],
    ],

];
