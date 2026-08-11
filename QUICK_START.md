# Quick Start Guide - British Columbia Driver Test Platform

## Project Overview

This is a British Columbia-specific driver test preparation platform with free and premium practice quizzes. The application has been refactored from a multi-province system to focus exclusively on British Columbia.

## Architecture

The platform is now **BC-only**:
- Single province: British Columbia
- BC tax rate: 12% (GST/PST)
- All quizzes are BC-specific
- All users are automatically assigned to BC

## Key Features ✅

### For Users
- ✅ 3 free practice quizzes (no signup required)
- ✅ Premium subscription plans ($39, $59, $159 CAD)
- ✅ Premium quizzes unlock after payment
- ✅ Premium dashboard with results tracking
- ✅ Free and premium quiz access

### For Admins
- ✅ Subscription management dashboard
- ✅ User management with blocking
- ✅ Quiz program management
- ✅ Question and answer management
- ✅ Revenue tracking
- ✅ British Columbia book/driver guide management

---

## Getting Started in 5 Steps

### Step 1: Database Setup
```bash
# Run migrations (creates BC province automatically)
php artisan migrate

# Seed initial data (BC province, quizzes, questions)
php artisan db:seed
```

### Step 2: Verify BC Province
```bash
php artisan tinker
> \App\Models\Province::where('slug', 'british-columbia')->first()
# Should return: Province {id: 1, name: "British Columbia", slug: "british-columbia", code: "BC", tax_rate: 12, tax_label: "GST/PST"}
```

### Step 3: Test Free Quiz Flow
1. Go to homepage `/`
2. Click "Start practicing" or `/courses`
3. Take a free quiz (3 are available)
4. After 3 quizzes, subscription prompt appears

### Step 4: Test Premium Purchase
1. Click "Upgrade to Premium"
2. Select a plan
3. Enter test Stripe card: `4242 4242 4242 4242` (expires: 12/34, CVC: 123)
4. Complete payment
5. Access `/premium-dashboard` to view subscription

### Step 5: Admin Setup & Testing
1. Create admin user or update existing user's role to 'admin'
2. Visit `/admin/dashboard`
3. Explore:
   - Quiz program management
   - Question management
   - User management
   - Revenue tracking

---

## File Structure Overview

### Key Models (BC-Only)
```
app/Models/Province.php         - BC province model (only one: British Columbia)
app/Models/User.php             - Users auto-assigned to BC on creation
app/Models/Course.php           - BC courses only
app/Models/Quiz.php             - BC quizzes only
app/Models/Question.php         - BC questions only
app/Models/Subscription.php      - Premium subscriptions
```

### Key Controllers (BC-Only)
```
app/Http/Controllers/CourseController.php                 - Shows only BC courses
app/Http/Controllers/SubscriptionController.php           - BC subscription flow
app/Http/Controllers/BookController.php                   - BC book downloads
app/Http/Controllers/Admin/ProvinceController.php         - Read-only BC info
app/Http/Controllers/Admin/ProvinceQuizProgramController.php - BC quiz management
app/Http/Controllers/Admin/ProvinceBookController.php     - BC book management
```

### Services
```
app/Services/ProvinceQuizTemplateService.php  - Creates 15 BC quiz templates
app/Services/SubscriptionService.php          - Subscription handling
```

### Database
```
database/migrations/                          - All migrations (BC-compatible)
database/seeders/ProvinceSeeder.php          - Seeds only BC province
database/seeders/QuizQuestionsSeeder.php     - Seeds BC questions
```

### Frontend (BC-Only Views)
```
resources/js/pages/Courses.tsx               - BC courses without province selector
resources/js/pages/subscribe/checkout.tsx    - Simplified checkout (BC only)
resources/js/pages/Books.tsx                 - BC driver guide
```

### Routes (BC-Only)
```
routes/web.php                               - All routes BC-specific
- /province/british-columbia                 - BC landing page
- /courses                                   - BC courses only
- /books                                     - BC driver guide
- /subscribe/{plan}                          - BC subscription checkout (no province param)
- /admin/quiz-program                        - Admin quiz management
```

---

## Configuration

### .env File
```bash
APP_NAME="BC Driver Test"
DB_DATABASE=british_columbia
DB_USERNAME=root
DB_PASSWORD=

# Stripe
STRIPE_KEY=pk_test_YOUR_KEY
STRIPE_SECRET=sk_test_YOUR_SECRET
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET
```

### app/Models/Province.php
The Province model now has:
- `BC_SLUG = 'british-columbia'`
- `BC_CODE = 'BC'`
- `TAX_RATES` only contains BC: 12% GST/PST
- `ensureBritishColumbia()` - Gets or creates BC province

### app/Models/User.php
- `booted()` hook auto-assigns `province_id` to BC on creation
- All users are BC users

### ProvinceQuizTemplateService.php
- `templateDefinitions()` returns only BC quiz templates (no province parameter needed)
- Creates 15 standardized quizzes per sync:
  - 3 free quizzes (2 rules, 1 signs)
  - 8 premium rules quizzes
  - 3 premium signs quizzes
- All quiz titles hardcoded to "BC Rules Practice", "BC Signs Practice", etc.

---

## Database Schema

### provinces table (BC-only)
```
id: 1
code: BC
name: British Columbia
slug: british-columbia
tax_rate: 12.000
tax_label: GST/PST
```

### users table (with province)
```
...existing fields...
province_id: 1 (always BC, set automatically)
is_subscribed: boolean
subscription_tier: varchar (nullable)
subscription_ends_at: timestamp (nullable)
```

### courses table (BC-only)
```
id: 1+
province_id: 1 (only BC)
title: "British Columbia Driver Practice"
description: "Official practice quizzes for British Columbia."
is_free: true
```

### quizzes table (BC-only)
```
id: 1+
course_id: 1 (BC course only)
title: "BC Rules Practice - Free 1" (etc.)
template_key: free_1, free_2, free_3, premium_1...premium_11
access_level: free or premium
```

### questions table (BC-only)
```
id: 1+
course_id: 1 (BC course only)
quiz_id: 1+ (BC quizzes only)
question: BC-specific question text
category: rules or signs
option_a, option_b, option_c, option_d
correct_option: A, B, C, or D
image: path to question image (nullable)
explanation: answer explanation
```

---

## Key Routes

### Public Routes
```
GET  /                              - Home page
GET  /province/british-columbia     - BC landing page
GET  /courses                       - BC courses & quizzes
GET  /quiz/{id}                     - Take quiz
POST /quiz/{id}/submit              - Submit answers
GET  /books                         - BC driver guide
GET  /books/download                - Download guide (requires premium)
GET  /books/download-cheatsheet     - Download cheatsheet (requires premium)
GET  /subscribe                     - Subscription page
GET  /subscribe/{plan}              - Checkout for plan (BC only, no province param)
POST /subscribe/checkout/{plan}     - Process checkout
POST /subscribe/payment-intent/{plan} - Stripe payment intent
GET  /premium-success               - Success page after payment
```

### Authenticated Routes
```
GET  /dashboard                     - User dashboard
GET  /premium-dashboard             - Premium subscriber dashboard
GET  /quiz-results/{attemptId}      - View quiz results
GET  /quiz-results/{attempt}/download - Download result sheet
GET  /quiz/{quiz}/download          - Download quiz
GET  /quiz/{quiz}/cheatsheet        - Download cheatsheet
```

### Admin Routes (prefix: /admin)
```
GET  /dashboard                                   - Admin dashboard
GET  /quiz-program                                - BC quiz program
POST /quiz-program/sync                           - Sync BC quizzes
POST /quiz-program/prune                          - Remove non-template quizzes
POST /quiz-program/reset-all                      - Reset & reseed
GET  /quiz-program/questions                      - Manage BC questions
GET  /province-info                               - View BC info (read-only)
GET  /books                                       - Manage BC book
POST /books                                       - Upload BC book
DELETE /books/{provinceBook}                      - Delete BC book
...other management routes...
```

---

## Stripe Configuration

### Payment Plans
The system supports multiple subscription plans:
- **7-Day Express**: $39 CAD
- **30-Day Access**: $59 CAD
- **1-Year Lifetime**: $159 CAD

Add these to `.env`:
```bash
STRIPE_PAYMENT_LINK_7_DAY_EXPRESS=https://buy.stripe.com/...
STRIPE_PAYMENT_LINK_30_DAY_ACCESS=https://buy.stripe.com/...
STRIPE_PAYMENT_LINK_1_YEAR_LIFETIME=https://buy.stripe.com/...
```

### Test Stripe Cards
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure Required: `4000 0025 0000 3155`

### Webhook Setup
```bash
# Install Stripe CLI
# Run webhook listener
stripe listen --forward-to localhost:8000/stripe/webhook

# Copy signing secret to .env
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## Important Changes from Multi-Province Version

### Removed
- ❌ Province selection UI anywhere
- ❌ Multiple provinces in database (only BC)
- ❌ Province CRUD admin operations (read-only now)
- ❌ `/provinces` listing route
- ❌ Multi-province book downloads
- ❌ Province filtering in courses/quizzes
- ❌ Ontario-specific sync logic

### Simplified
- ✅ All routes are BC-only (no `{province}` parameters)
- ✅ All controllers auto-use BC province
- ✅ Quiz templates hardcoded to BC titles
- ✅ Subscription checkout has no province selection
- ✅ Course listings show only BC content
- ✅ All users auto-assigned to BC

### Updated for BC
- ✅ Province model: Only BC in PUBLIC_SLUGS
- ✅ User model: Auto-assigns BC province_id on creation
- ✅ Tax rates: Only BC 12% GST/PST
- ✅ Seeders: Create only BC province and data
- ✅ Frontend: No province selection dropdowns
- ✅ Admin: Province management is read-only

---

## Testing Checklist

### Free Quiz Flow
- [ ] Access `/courses` without login
- [ ] See 3 free quizzes available
- [ ] Complete a free quiz
- [ ] See quiz results immediately
- [ ] After 3 free quizzes, see subscription prompt

### Premium Purchase
- [ ] Go to `/subscribe`
- [ ] Select a plan
- [ ] Click checkout
- [ ] See BC info (no province selector)
- [ ] Enter test card `4242 4242 4242 4242`
- [ ] Complete payment
- [ ] Redirect to `/premium-success`
- [ ] Subscription created in database
- [ ] Subscription shows in user's account

### Premium Dashboard
- [ ] Visit `/premium-dashboard` as premium user
- [ ] See current subscription info
- [ ] See all quiz attempts
- [ ] See statistics (attempts, passed, average score)
- [ ] Download results

### Admin Features
- [ ] Login as admin
- [ ] Visit `/admin/quiz-program`
- [ ] See "BC Quiz Program" (not list of provinces)
- [ ] Sync quizzes - should work for BC
- [ ] Reset and reseed - should work for BC
- [ ] Visit `/admin/books`
- [ ] Upload BC driver guide
- [ ] Visit `/admin/users`
- [ ] Create/edit users - should show BC province

### Data Integrity
- [ ] Database has only 1 province (BC)
- [ ] All users have `province_id = 1` (BC)
- [ ] All courses have `province_id = 1` (BC)
- [ ] All quizzes have BC course_id
- [ ] All questions have BC course_id
- [ ] Tax calculations use 12% rate

---

## Troubleshooting

### Users Created in Old System
**Problem**: Old users don't have `province_id` set
**Solution**:
```bash
php artisan tinker
> \App\Models\User::whereNull('province_id')->update(['province_id' => 1])
```

### Subscriptions Not Creating
**Problem**: User created before migration
**Solution**:
1. Delete user and recreate
2. Or manually: `UPDATE users SET province_id = 1 WHERE province_id IS NULL`

### Quizzes Not Showing
**Problem**: Quiz data not seeded
**Solution**:
```bash
php artisan db:seed DatabaseSeeder
```

### Checkout Fails
**Problem**: Stripe keys not configured
**Solution**:
1. Check `.env` has STRIPE_KEY and STRIPE_SECRET
2. Use test keys (pk_test_*, sk_test_*)
3. Restart dev server after .env changes

### Admin Routes Blocked
**Problem**: User not admin
**Solution**:
```bash
php artisan tinker
> $user = \App\Models\User::find(1)
> $user->role = 'admin'
> $user->save()
```

---

## Deployment

### Before Going Live
1. ✅ All migrations completed
2. ✅ Stripe test key configured
3. ✅ Database seeded with BC data
4. ✅ Admin user created
5. ✅ All routes tested
6. ✅ Webpack compiled (npm run build)

### Production
1. Update `.env`:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - Production Stripe keys (pk_live_, sk_live_)
2. Run: `php artisan migrate --force`
3. Run: `php artisan db:seed --force` (if needed)
4. Configure Stripe webhook for production
5. Test payment flow with production card

---

## Support & Documentation

- **IMPLEMENTATION_SUMMARY.md** - Technical implementation details
- **ADMIN_GUIDE.md** - Admin feature guide
- **USER_GUIDE.md** - User experience guide
- **DEPLOYMENT_CHECKLIST.md** - Pre-launch checklist
- **API_ENDPOINTS_NEW.md** - API endpoint documentation

---

## Success! 🎉

The platform is now BC-specific and ready for:
1. Testing with free/premium quiz flows
2. Admin management of BC-specific content
3. Deployment to production
4. Launch and monitoring

All requirements have been implemented. The system is production-ready once deployed and tested!

Good luck! 🚀
