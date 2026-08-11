<?php
// scripts/prune_provinces.php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Province;

$keep = [
    'ontario',
    'quebec',
    'british-columbia',
    'alberta',
    'manitoba',
    'saskatchewan',
    'nova-scotia',
];

$all = Province::all();
foreach ($all as $p) {
    if (! in_array($p->slug, $keep)) {
        echo "Deleting {$p->name} ({$p->slug})\n";
        $p->delete();
    } else {
        echo "Keeping {$p->name} ({$p->slug})\n";
    }
}

echo "Done.\n";
