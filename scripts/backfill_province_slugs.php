<?php
// scripts/backfill_province_slugs.php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Province;
use Illuminate\Support\Facades\DB;

$provs = Province::all();
foreach ($provs as $p) {
    if (empty($p->slug) && ! empty($p->name)) {
        $p->slug = \Illuminate\Support\Str::slug($p->name);
        $p->save();
        echo "Backfilled slug for {$p->name} -> {$p->slug}\n";
    }
}

if ($provs->count() === 0) echo "No provinces found.\n";
