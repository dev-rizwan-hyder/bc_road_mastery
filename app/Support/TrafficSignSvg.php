<?php

namespace App\Support;

use App\Models\Question;

class TrafficSignSvg
{
    public static function forQuestion(Question $question): string
    {
        return self::document(self::art(self::kindForQuestion($question)));
    }

    public static function kindForQuestion(Question $question): string
    {
        return self::detect($question->question);
    }

    private static function detect(string $question): string
    {
        $text = strtolower($question);

        return match (true) {
            str_contains($text, 'octagon') || str_contains($text, 'eight-sided') => 'stop',
            str_contains($text, 'inverted') || str_contains($text, 'upside-down') || str_contains($text, 'yield') => 'yield',
            str_contains($text, 'horizontal bar') || str_contains($text, 'do not enter') => 'do-not-enter',
            str_contains($text, 'speed') || str_contains($text, 'black text') || str_contains($text, 'rectangular') => 'speed-limit',
            str_contains($text, 'two arrows pointing in opposite directions') || str_contains($text, 'two-way') => 'two-way',
            str_contains($text, 'construction') || str_contains($text, 'orange') || str_contains($text, 'shovel') => 'construction',
            str_contains($text, 'hospital') || str_contains($text, 'white "h"') || str_contains($text, 'white h') => 'hospital',
            str_contains($text, 'bicycle') => 'shared-path',
            str_contains($text, 'truck') || str_contains($text, 'slope') || str_contains($text, 'steep') => 'steep-hill',
            str_contains($text, 'u-turn') => 'no-u-turn',
            str_contains($text, 'green sign') || str_contains($text, 'highway') || str_contains($text, 'directional') => 'guide',
            str_contains($text, 'pedestrian walking') || str_contains($text, 'pedestrian crossing') => 'pedestrian',
            str_contains($text, 'snowflake') || str_contains($text, 'snowmobile') => 'no-snowmobile',
            str_contains($text, 'curved arrow') || str_contains($text, 'curve') || str_contains($text, 'bend') => 'curve-left',
            str_contains($text, 'merging') || str_contains($text, 'merge') => 'merge',
            str_contains($text, 'left arrow') || str_contains($text, 'left turn') => 'no-left-turn',
            str_contains($text, 'amber') || str_contains($text, 'yellow light') => 'amber-light',
            str_contains($text, 'railway') || str_contains($text, 'crossbuck') => 'railway',
            str_contains($text, 'winding') => 'winding-road',
            str_contains($text, 'deer') => 'deer',
            str_contains($text, 'parking') || str_contains($text, 'letter "p"') || str_contains($text, 'letter p') => 'no-parking',
            str_contains($text, 'black arrow pointing down') || str_contains($text, 'lane overhead') => 'lane-open',
            str_contains($text, 'wheelchair') || str_contains($text, 'accessible') => 'accessible',
            default => 'warning',
        };
    }

    private static function document(string $art): string
    {
        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Traffic sign illustration">
  <rect width="640" height="360" fill="#f8fafc"/>
  <rect x="32" y="28" width="576" height="304" rx="28" fill="#ffffff" stroke="#d8dee7" stroke-width="4"/>
  {$art}
</svg>
SVG;
    }

    private static function art(string $kind): string
    {
        return match ($kind) {
            'stop' => '<polygon points="274,72 366,72 431,137 431,223 366,288 274,288 209,223 209,137" fill="#d71920" stroke="#ffffff" stroke-width="10"/><text x="320" y="199" text-anchor="middle" font-family="Arial,sans-serif" font-size="64" font-weight="700" fill="#ffffff">STOP</text>',
            'yield' => '<polygon points="320,286 178,80 462,80" fill="#ffffff" stroke="#d71920" stroke-width="20"/><text x="320" y="175" text-anchor="middle" font-family="Arial,sans-serif" font-size="44" font-weight="700" fill="#d71920">YIELD</text>',
            'do-not-enter' => '<circle cx="320" cy="180" r="112" fill="#d71920"/><rect x="228" y="154" width="184" height="52" rx="8" fill="#ffffff"/><text x="320" y="242" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="700" fill="#ffffff">DO NOT ENTER</text>',
            'speed-limit' => '<rect x="228" y="70" width="184" height="220" rx="10" fill="#ffffff" stroke="#111827" stroke-width="8"/><text x="320" y="126" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#111827">MAXIMUM</text><text x="320" y="220" text-anchor="middle" font-family="Arial,sans-serif" font-size="86" font-weight="700" fill="#111827">50</text>',
            'two-way' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M280 248V120m0 0l-34 34m34-34l34 34M360 112v128m0 0l-34-34m34 34l34-34" stroke="#111827" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>',
            'construction' => '<polygon points="320,50 455,180 320,310 185,180" fill="#fb923c" stroke="#111827" stroke-width="8"/><path d="M248 238l104-104M292 118l70 70M224 248h192" stroke="#111827" stroke-width="18" stroke-linecap="round"/><circle cx="276" cy="110" r="16" fill="#111827"/>',
            'hospital' => '<rect x="218" y="70" width="204" height="220" rx="16" fill="#2563eb"/><text x="320" y="225" text-anchor="middle" font-family="Arial,sans-serif" font-size="150" font-weight="700" fill="#ffffff">H</text>',
            'shared-path' => '<rect x="210" y="70" width="220" height="220" rx="22" fill="#2563eb"/><circle cx="282" cy="134" r="18" fill="#ffffff"/><path d="M282 156v58m-34 58l34-58 34 58m-58-80h50" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="365" cy="220" r="34" fill="none" stroke="#ffffff" stroke-width="12"/><path d="M336 220h60l-26-44h-28" stroke="#ffffff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>',
            'steep-hill' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M238 238h180L238 140z" fill="#111827"/><rect x="268" y="158" width="62" height="36" rx="5" fill="#ffd84d"/><circle cx="284" cy="202" r="10" fill="#ffd84d"/><circle cx="334" cy="202" r="10" fill="#ffd84d"/>',
            'no-u-turn' => '<rect x="220" y="70" width="200" height="220" rx="12" fill="#ffffff" stroke="#111827" stroke-width="7"/><path d="M282 228v-76c0-44 76-44 76 0v18" stroke="#111827" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M358 170l-34-18 34-20z" fill="#111827"/><circle cx="320" cy="180" r="110" fill="none" stroke="#d71920" stroke-width="16"/><path d="M244 256l152-152" stroke="#d71920" stroke-width="18" stroke-linecap="round"/>',
            'guide' => '<rect x="170" y="92" width="300" height="176" rx="8" fill="#15803d"/><path d="M440 180h-170m100-52 70 52-70 52" stroke="#ffffff" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="242" y="154" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="700" fill="#ffffff">EXIT</text><text x="242" y="212" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#ffffff">12</text>',
            'pedestrian' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><circle cx="320" cy="124" r="18" fill="#111827"/><path d="M320 146l-18 54-42 58m62-108 40 46 34 6m-78 0 46 64" stroke="#111827" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>',
            'no-snowmobile' => '<rect x="220" y="70" width="200" height="220" rx="12" fill="#ffffff" stroke="#111827" stroke-width="7"/><path d="M260 214h112l32 24M282 174l54 38m20-44l-48 58" stroke="#111827" stroke-width="14" stroke-linecap="round"/><circle cx="320" cy="180" r="110" fill="none" stroke="#d71920" stroke-width="16"/><path d="M244 256l152-152" stroke="#d71920" stroke-width="18" stroke-linecap="round"/>',
            'curve-left' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M360 254V152c0-34-28-62-62-62h-38" stroke="#111827" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M260 90l38-32v64z" fill="#111827"/>',
            'merge' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M290 260V94m0 0l-32 36m32-36l32 36M372 248c-4-58-36-80-82-102" stroke="#111827" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
            'no-left-turn' => '<rect x="220" y="70" width="200" height="220" rx="12" fill="#ffffff" stroke="#111827" stroke-width="7"/><path d="M356 232v-76c0-28-22-50-50-50h-42" stroke="#111827" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M264 106l36-28v56z" fill="#111827"/><circle cx="320" cy="180" r="110" fill="none" stroke="#d71920" stroke-width="16"/><path d="M244 256l152-152" stroke="#d71920" stroke-width="18" stroke-linecap="round"/>',
            'amber-light' => '<rect x="268" y="56" width="104" height="248" rx="42" fill="#111827"/><circle cx="320" cy="180" r="38" fill="#fbbf24"/><circle cx="320" cy="104" r="30" fill="#374151"/><circle cx="320" cy="256" r="30" fill="#374151"/>',
            'railway' => '<g transform="translate(320 180) rotate(-45)"><rect x="-142" y="-22" width="284" height="44" rx="8" fill="#ffffff" stroke="#111827" stroke-width="8"/></g><g transform="translate(320 180) rotate(45)"><rect x="-142" y="-22" width="284" height="44" rx="8" fill="#ffffff" stroke="#111827" stroke-width="8"/></g><text x="250" y="114" font-family="Arial,sans-serif" font-size="32" font-weight="700" fill="#111827">RAIL</text><text x="332" y="262" font-family="Arial,sans-serif" font-size="32" font-weight="700" fill="#111827">ROAD</text>',
            'winding-road' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M332 270c78-72-78-86 0-150 24-20 34-44 22-70" stroke="#111827" stroke-width="22" fill="none" stroke-linecap="round"/>',
            'deer' => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><path d="M248 210l58-44 54 4 44-34m-98 30 28 90m28-86 36 86m-116-54-34 54m78-92-28-54m78 58 26-54m-4 22 36-24" stroke="#111827" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="408" cy="128" r="10" fill="#111827"/>',
            'no-parking' => '<rect x="226" y="70" width="188" height="220" rx="12" fill="#ffffff" stroke="#111827" stroke-width="7"/><text x="320" y="218" text-anchor="middle" font-family="Arial,sans-serif" font-size="116" font-weight="700" fill="#111827">P</text><circle cx="320" cy="180" r="110" fill="none" stroke="#d71920" stroke-width="16"/><path d="M244 256l152-152" stroke="#d71920" stroke-width="18" stroke-linecap="round"/>',
            'lane-open' => '<rect x="202" y="58" width="236" height="244" rx="10" fill="#111827"/><path d="M320 96v142m0 0l-48-48m48 48l48-48" stroke="#ffffff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>',
            'accessible' => '<rect x="220" y="70" width="200" height="220" rx="16" fill="#2563eb"/><circle cx="320" cy="122" r="24" fill="#ffffff"/><path d="M320 152v54h58m-58-28h-54m22 0c-28 20-30 66 4 86 34 20 74-2 80-40" stroke="#ffffff" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
            default => '<polygon points="320,50 455,180 320,310 185,180" fill="#ffd84d" stroke="#111827" stroke-width="8"/><text x="320" y="204" text-anchor="middle" font-family="Arial,sans-serif" font-size="54" font-weight="700" fill="#111827">!</text>',
        };
    }
}
