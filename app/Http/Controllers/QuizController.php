<?php

namespace App\Http\Controllers;

use App\Models\Attempt;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
use App\Support\TrafficSignSvg;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class QuizController extends Controller
{
    public function __construct(private readonly ProvinceQuizTemplateService $templates) {}

    public function show(Request $request, int $id)
    {
        $user = Auth::user();
        $quiz = Quiz::with(['course.province'])->findOrFail($id);

        if (! $user) {
            return $this->redirectToLogin($request, 'Please sign in to take this quiz.');
        }

        if ($user->is_blocked) {
            return redirect()->route('home')->with('error', 'Your account has been blocked.');
        }

        $this->templates->ensureProvinceQuizData($quiz->course->province);
        $this->templates->ensureQuizQuestionPool($quiz);
        $quiz->load(['course.province']);

        $isSubscribed = (bool) $user->hasActiveSubscription();
        $provinceAllowed = $user->province_id && $quiz->course->province_id === $user->province_id;
        $hasPremiumAccessForQuiz = $isSubscribed && $provinceAllowed;

        if ($quiz->isPremium()) {
            if (! $isSubscribed) {
                return redirect()->route('subscribe')->with(
                    'message',
                    'This quiz requires a Premium subscription.'
                );
            }

            if (! $provinceAllowed) {
                return redirect()->route('dashboard')->with(
                    'error',
                    'Your premium subscription only includes quizzes from your selected province.'
                );
            }
        }

        // Free quiz retakes are allowed, so we don't redirect here.

        // Load all 20 questions assigned to this quiz
        $questions = $quiz->questions()
            ->orderBy('id', 'asc')
            ->limit(20)
            ->get();

        // If we don't have exactly 20 questions, show error
        if ($questions->count() < 20) {
            return Inertia::render('QuizPage', [
                'remaining' => -1,
                'quiz' => [
                    'id' => $quiz->id,
                    'title' => $quiz->title,
                    'access_level' => $quiz->access_level,
                    'duration_seconds' => (int) ($quiz->duration_seconds ?: 360),
                    'passing_score' => (int) ($quiz->passing_score ?: 80),
                    'questions' => [],
                    'question_target' => 0,
                    'download_url' => null,
                    'cheat_sheet_url' => null,
                ],
                'isPremiumUser' => $hasPremiumAccessForQuiz,
            ]);
        }

        $questionIdsForDownload = $questions->pluck('id')->implode(',');

        $payload = [
            'id' => $quiz->id,
            'title' => $quiz->title,
            'access_level' => $quiz->access_level,
            'duration_seconds' => (int) ($quiz->duration_seconds ?: 360),
            'passing_score' => (int) ($quiz->passing_score ?: 80),
            'question_target' => $questions->count(),
            'download_url' => $hasPremiumAccessForQuiz ? route('quiz.download', [
                'quiz' => $quiz,
                'questions' => $questionIdsForDownload,
            ]) : null,
            'cheat_sheet_url' => $hasPremiumAccessForQuiz ? route('quiz.cheatsheet', [
                'quiz' => $quiz,
                'questions' => $questionIdsForDownload,
            ]) : null,
            'questions' => $questions->map(function ($q) {
                return [
                    'id' => $q->id,
                    'question' => $q->question,
                    'image_url' => $q->imageUrl(),
                    'answers' => $q->multipleChoiceAnswers(),
                ];
            })->values()->all(),
        ];

        return Inertia::render('QuizPage', [
            'remaining' => -1,
            'quiz' => $payload,
            'isPremiumUser' => $hasPremiumAccessForQuiz,
        ]);
    }

    public function downloadQuiz(Request $request, Quiz $quiz)
    {
        $redirect = $this->authorizePremiumDownload($request, $quiz);

        if ($redirect) {
            return $redirect;
        }

        $questions = $this->downloadQuestions($request, $quiz);
        $pdf = $this->downloadPdf($quiz, $questions, false);

        return response($pdf, 200, $this->downloadHeaders($quiz, 'quiz'));
    }

    public function downloadCheatSheet(Request $request, Quiz $quiz)
    {
        $redirect = $this->authorizePremiumDownload($request, $quiz);

        if ($redirect) {
            return $redirect;
        }

        $questions = $this->downloadQuestions($request, $quiz);
        $pdf = $this->downloadPdf($quiz, $questions, true);

        return response($pdf, 200, $this->downloadHeaders($quiz, 'cheatsheet'));
    }

    public function downloadResultSheet(Request $request, Attempt $attempt)
    {
        $user = $request->user();

        if (! $user) {
            return $this->redirectToLogin($request, 'Please sign in to download result sheets.');
        }

        if ($user->is_blocked) {
            return redirect()->route('home')->with('error', 'Your account has been blocked.');
        }

        abort_unless($attempt->user_id === $user->id, 404);

        $attempt->loadMissing('quiz.course.province');
        $quiz = $attempt->quiz;

        abort_unless($quiz && $quiz->course && $quiz->course->province, 404);

        if (! $user->province_id || $quiz->course->province_id !== $user->province_id) {
            return redirect()->route('dashboard')->with(
                'error',
                'You can only download results from your assigned province.'
            );
        }

        if (! $user->hasActiveSubscription()) {
            return redirect()->route('subscribe')->with(
                'message',
                'Downloadable result sheets require a Premium subscription.'
            );
        }

        $details = collect($attempt->detail_json ?? [])
            ->filter(fn ($detail) => is_array($detail) && isset($detail['question_id']))
            ->values();

        abort_if($details->isEmpty(), 404, 'Result sheet is unavailable for this attempt.');

        $questionIds = $details
            ->pluck('question_id')
            ->filter(fn ($id) => is_numeric($id))
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values();

        $questionsById = $quiz->questions()
            ->whereIn('id', $questionIds)
            ->get()
            ->keyBy('id');

        $questions = $questionIds
            ->map(fn (int $id) => $questionsById->get($id))
            ->filter()
            ->values();

        abort_if($questions->isEmpty(), 404, 'Result sheet questions are unavailable.');

        $score = rtrim(rtrim(number_format((float) $attempt->score, 2, '.', ''), '0'), '.');
        $correctCount = (int) ($attempt->correct_count ?? $details->where('correct', true)->count());
        $subtitle = sprintf(
            'Attempt #%d - Score: %s%% - %d of %d correct - Completed %s',
            $attempt->id,
            $score,
            $correctCount,
            $details->count(),
            optional($attempt->created_at)->format('Y-m-d H:i') ?? 'N/A'
        );

        $pdf = $this->downloadPdf(
            $quiz,
            $questions,
            true,
            'Quiz Result Sheet',
            $subtitle,
            $details->all()
        );

        return response($pdf, 200, $this->downloadHeaders($quiz, 'attempt-'.$attempt->id.'-result-sheet'));
    }

    public function results(int $attemptId)
    {
        $user = Auth::user();

        $attempt = Attempt::with('quiz')
            ->where('id', $attemptId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        // Prepare results data
        $details = $attempt->detail_json ?? [];
        $quiz = $attempt->quiz;

        // Load question details for each answer
        $questionsWithDetails = [];
        foreach ($details as $detail) {
            $question = $quiz->questions()->find($detail['question_id']);
            if ($question) {
                $questionsWithDetails[] = [
                    'id' => $question->id,
                    'question' => $question->question,
                    'correct_option' => $detail['correct_option'],
                    'chosen' => $detail['chosen'],
                    'correct' => $detail['correct'],
                    'explanation' => $question->explanation ?? null,
                    'answers' => $question->multipleChoiceAnswers(),
                ];
            }
        }

        return Inertia::render('QuizResults', [
            'attempt' => [
                'id' => $attempt->id,
                'quiz_id' => $attempt->quiz_id,
                'quiz_title' => $quiz->title,
                'score' => $attempt->score,
                'passed' => $attempt->passed,
                'correct_count' => $attempt->correct_count,
                'total_questions' => count($details),
                'time_spent_seconds' => $attempt->time_spent_seconds,
                'completed_at' => $attempt->created_at->format('Y-m-d H:i:s'),
                'passing_score' => $quiz->passing_score ?? 80,
                'details' => $questionsWithDetails,
            ],
        ]);
    }

    public function submit(Request $request, int $id)
    {
        $user = Auth::user();
        $quiz = Quiz::with('course.province')->findOrFail($id);

        if (! $user) {
            return response()->json([
                'error' => 'Please sign in to submit this quiz.',
                'login_url' => route('login', ['redirect' => route('quiz.show', $quiz->id)]),
            ], 401);
        }

        if ($user->is_blocked) {
            return response()->json(['error' => 'Your account has been blocked.'], 403);
        }

        $this->templates->ensureProvinceQuizData($quiz->course->province);
        $this->templates->ensureQuizQuestionPool($quiz);
        $quiz->load('course.province');

        $isSubscribed = (bool) $user->hasActiveSubscription();
        $provinceAllowed = $user->province_id && $quiz->course->province_id === $user->province_id;
        $hasPremiumAccessForQuiz = $isSubscribed && $provinceAllowed;

        if ($quiz->isPremium()) {
            if (! $isSubscribed) {
                return response()->json([
                    'error' => 'Premium subscription required.',
                    'redirect' => route('subscribe'),
                ], 403);
            }

            if (! $provinceAllowed) {
                return response()->json([
                    'error' => 'Your premium subscription only includes quizzes from your selected province.',
                    'redirect' => route('dashboard'),
                ], 403);
            }
        }

        // Free quiz retakes are allowed, so we don't block submission here.

        $data = $request->validate([
            'question_ids' => 'required|array|size:20',
            'question_ids.*' => 'required|integer|distinct',
            'answers' => 'required|array',
            'answers.*' => 'nullable|string|in:A,B,C,D',
            'time_spent_seconds' => 'nullable|integer|min:0|max:7200',
        ]);

        // Get the exact 20 questions that were displayed to the user
        $submittedQuestionIds = $data['question_ids'];
        $questions = $quiz->questions()
            ->whereIn('id', $submittedQuestionIds)
            ->get();

        if ($questions->count() === 0) {
            return response()->json(['error' => 'No valid questions found.'], 422);
        }

        // Validate question count
        if ($questions->count() !== 20) {
            return response()->json(['error' => 'Quiz is missing some questions. Please reload and try again.'], 422);
        }

        // No need to check rules/signs distribution since some quizzes are rules-only and some signs-only.

        $allowedIds = $questions->pluck('id')->all();
        foreach ($submittedQuestionIds as $qid) {
            if (! in_array((int) $qid, $allowedIds, true)) {
                return response()->json(['error' => 'Invalid question in submission.'], 422);
            }
        }

        $correct = 0;
        $detail = [];

        foreach ($questions as $question) {
            $chosen = $data['answers'][$question->id] ?? null;
            $isCorrect = $chosen && strtoupper((string) $chosen) === strtoupper((string) $question->correct_option);
            if ($isCorrect) {
                $correct++;
            }

            $detail[] = [
                'question_id' => $question->id,
                'correct' => $isCorrect,
                'chosen' => $chosen,
                'correct_option' => $question->correct_option,
                'question' => $question->question,
                'explanation' => $question->explanation ?? null,
            ];
        }

        $total = $questions->count();
        $score = $total > 0 ? round(($correct / $total) * 100, 2) : 0;
        $passing = (int) ($quiz->passing_score ?: 80);
        $passed = $score >= $passing;

        $timeSpent = $data['time_spent_seconds'] ?? null;

        $attempt = Attempt::create([
            'user_id' => $user->id,
            'quiz_id' => $quiz->id,
            'score' => $score,
            'passed' => $passed,
            'time_spent_seconds' => $timeSpent,
            'correct_count' => $correct,
            'detail_json' => $detail,
        ]);

        $response = [
            'score' => $score,
            'passed' => $passed,
            'correct_count' => $correct,
            'total' => $total,
            'time_spent_seconds' => $timeSpent,
            'attempt_id' => $attempt?->id,
            'remaining' => -1,
            'results_url' => $attempt ? route('quiz.results', $attempt->id) : null,
            'redirect' => null,
        ];

        if ($hasPremiumAccessForQuiz) {
            $response['detail'] = $detail;
            $response['quiz_title'] = $quiz->title;
        }

        return response()->json($response);
    }

    private function redirectToLogin(Request $request, string $message): RedirectResponse
    {
        return redirect()
            ->route('login', ['redirect' => $request->fullUrl()])
            ->with('message', $message);
    }

    private function authorizePremiumDownload(Request $request, Quiz $quiz): ?RedirectResponse
    {
        $user = $request->user();

        if (! $user) {
            return $this->redirectToLogin($request, 'Please sign in to download quiz materials.');
        }

        if ($user->is_blocked) {
            return redirect()->route('home')->with('error', 'Your account has been blocked.');
        }

        $quiz->loadMissing('course.province');

        if (! $quiz->course || ! $quiz->course->province) {
            abort(404);
        }

        $this->templates->ensureProvinceQuizData($quiz->course->province);
        $this->templates->ensureQuizQuestionPool($quiz);
        $quiz->load('course.province');

        if (! $user->province_id || $quiz->course->province_id !== $user->province_id) {
            return redirect()->route('dashboard')->with(
                'error',
                'You can only download quizzes from your assigned province.'
            );
        }

        if (! $user->hasActiveSubscription()) {
            return redirect()->route('subscribe')->with(
                'message',
                'Downloadable quiz materials require a Premium subscription.'
            );
        }

        return null;
    }

    private function downloadQuestions(Request $request, Quiz $quiz)
    {
        $requestedIds = collect(explode(',', (string) $request->query('questions', '')))
            ->map(fn (string $id) => trim($id))
            ->filter(fn (string $id) => ctype_digit($id))
            ->map(fn (string $id) => (int) $id)
            ->unique()
            ->values();

        if ($request->filled('questions')) {
            abort_if($requestedIds->count() !== 20, 422, 'Download links must include exactly 20 quiz questions.');

            $questionsById = $quiz->questions()
                ->whereIn('id', $requestedIds)
                ->get()
                ->keyBy('id');

            $questions = $requestedIds
                ->map(fn (int $id) => $questionsById->get($id))
                ->filter()
                ->values();

            abort_if($questions->count() !== 20, 404);

            return $questions;
        }

        return $quiz->questions()
            ->orderBy('id')
            ->limit(20)
            ->get();
    }

    private function downloadPdf(
        Quiz $quiz,
        $questions,
        bool $withAnswers,
        ?string $title = null,
        ?string $subtitle = null,
        array $attemptDetails = []
    ): string
    {
        $province = $quiz->course?->province?->name ?? 'Canada';
        $title ??= $withAnswers ? 'Premium Cheat Sheet' : 'Premium Quiz Download';
        $subtitle ??= $withAnswers
            ? 'Correct answers and explanations for premium study.'
            : 'Printable practice packet for offline review.';
        $detailsByQuestionId = collect($attemptDetails)
            ->filter(fn ($detail) => is_array($detail) && isset($detail['question_id']))
            ->keyBy(fn ($detail) => (int) $detail['question_id']);

        $writer = new class
        {
            private const PAGE_WIDTH = 612;

            private const PAGE_HEIGHT = 792;

            private const MARGIN = 54;

            /** @var array<int, string> */
            private array $pages = [''];

            /** @var array<int, array{name: string, data: string, width: int, height: int}> */
            private array $images = [];

            private int $pageIndex = 0;

            private float $y = 738;

            public function addTitle(string $text): void
            {
                $this->addWrapped($text, 'F2', 20, 0, 26);
            }

            public function addMeta(string $text): void
            {
                $this->addWrapped($text, 'F1', 10, 0, 16);
                $this->space(12);
            }

            public function addHeading(string $text): void
            {
                $this->space(8);
                $this->addWrapped($text, 'F2', 12, 0, 16);
            }

            public function addText(string $text, int $indent = 0): void
            {
                $this->addWrapped($text, 'F1', 10, $indent, 14);
            }

            public function addBoldText(string $text, int $indent = 0): void
            {
                $this->addWrapped($text, 'F2', 10, $indent, 14);
            }

            public function addImage(string $jpegData, int $width, int $height, float $maxWidth = 260, float $maxHeight = 150): void
            {
                if ($jpegData === '' || $width <= 0 || $height <= 0) {
                    return;
                }

                $scale = min($maxWidth / $width, $maxHeight / $height);
                $displayWidth = $width * $scale;
                $displayHeight = $height * $scale;

                if ($this->y < self::MARGIN + $displayHeight + 12) {
                    $this->newPage();
                }

                $name = 'Im'.(count($this->images) + 1);
                $this->images[] = [
                    'name' => $name,
                    'data' => $jpegData,
                    'width' => $width,
                    'height' => $height,
                ];

                $x = self::MARGIN;
                $imageY = $this->y - $displayHeight;
                $this->pages[$this->pageIndex] .= sprintf(
                    "q %.2f 0 0 %.2f %.2f %.2f cm /%s Do Q\n",
                    $displayWidth,
                    $displayHeight,
                    $x,
                    $imageY,
                    $name
                );
                $this->y = $imageY - 12;
            }

            public function space(float $amount): void
            {
                $this->y -= $amount;
                if ($this->y < self::MARGIN) {
                    $this->newPage();
                }
            }

            public function output(): string
            {
                return $this->buildPdf();
            }

            private function addWrapped(string $text, string $font, int $size, int $indent, int $lineHeight): void
            {
                $availableWidth = self::PAGE_WIDTH - (self::MARGIN * 2) - $indent;
                $maxChars = max(28, (int) floor($availableWidth / ($size * 0.52)));
                $paragraphs = preg_split("/\r\n|\r|\n/", trim($this->normalizeText($text))) ?: [''];

                foreach ($paragraphs as $paragraph) {
                    $lines = explode("\n", wordwrap($paragraph === '' ? ' ' : $paragraph, $maxChars, "\n", true));

                    foreach ($lines as $line) {
                        $this->line($line, $font, $size, $indent, $lineHeight);
                    }
                }
            }

            private function line(string $text, string $font, int $size, int $indent, int $lineHeight): void
            {
                if ($this->y < self::MARGIN + $lineHeight) {
                    $this->newPage();
                }

                $x = self::MARGIN + $indent;
                $this->pages[$this->pageIndex] .= sprintf(
                    "BT /%s %d Tf 1 0 0 1 %.2f %.2f Tm (%s) Tj ET\n",
                    $font,
                    $size,
                    $x,
                    $this->y,
                    $this->escapePdfText($text)
                );
                $this->y -= $lineHeight;
            }

            private function newPage(): void
            {
                $this->pages[] = '';
                $this->pageIndex++;
                $this->y = 738;
            }

            private function normalizeText(string $text): string
            {
                $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $text = str_replace(["\u{2018}", "\u{2019}", "\u{201C}", "\u{201D}", "\u{2013}", "\u{2014}"], ["'", "'", '"', '"', '-', '-'], $text);
                $text = preg_replace('/[ \t]+/', ' ', $text) ?? $text;

                return trim($text);
            }

            private function escapePdfText(string $text): string
            {
                $encoded = iconv('UTF-8', 'Windows-1252//TRANSLIT//IGNORE', $text);
                $encoded = $encoded === false ? $text : $encoded;
                $encoded = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $encoded) ?? $encoded;

                return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $encoded);
            }

            private function buildPdf(): string
            {
                $objects = [
                    1 => '<< /Type /Catalog /Pages 2 0 R >>',
                    3 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
                    4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
                ];
                $kids = [];
                $nextId = 5;
                $imageResources = '';

                foreach ($this->images as $image) {
                    $imageId = $nextId++;
                    $objects[$imageId] = '<< /Type /XObject /Subtype /Image /Width '.$image['width'].' /Height '.$image['height'].' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '.strlen($image['data'])." >>\nstream\n".$image['data']."\nendstream";
                    $imageResources .= '/'.$image['name'].' '.$imageId.' 0 R ';
                }

                $xObjectResources = $imageResources !== ''
                    ? ' /XObject << '.$imageResources.'>>'
                    : '';

                foreach ($this->pages as $content) {
                    $contentId = $nextId++;
                    $pageId = $nextId++;
                    $objects[$contentId] = '<< /Length '.strlen($content)." >>\nstream\n".$content.'endstream';
                    $objects[$pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '.self::PAGE_WIDTH.' '.self::PAGE_HEIGHT.'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>'.$xObjectResources.' >> /Contents '.$contentId.' 0 R >>';
                    $kids[] = $pageId.' 0 R';
                }

                $objects[2] = '<< /Type /Pages /Kids ['.implode(' ', $kids).'] /Count '.count($kids).' >>';
                ksort($objects);

                $pdf = "%PDF-1.4\n";
                $offsets = [0 => 0];

                foreach ($objects as $id => $body) {
                    $offsets[$id] = strlen($pdf);
                    $pdf .= $id." 0 obj\n".$body."\nendobj\n";
                }

                $xref = strlen($pdf);
                $pdf .= "xref\n0 ".(count($objects) + 1)."\n";
                $pdf .= "0000000000 65535 f \n";

                for ($id = 1; $id <= count($objects); $id++) {
                    $pdf .= sprintf("%010d 00000 n \n", $offsets[$id]);
                }

                $pdf .= "trailer\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\n";
                $pdf .= "startxref\n".$xref."\n%%EOF";

                return $pdf;
            }
        };

        $writer->addTitle($quiz->title);
        $writer->addMeta($province.' - '.$title.' - '.$subtitle.' - '.$questions->count().' questions');

        foreach ($questions->values() as $index => $question) {
            $writer->addHeading('Question '.($index + 1).' - '.ucfirst((string) $question->category));
            $writer->addBoldText($question->question);
            $attemptDetail = $detailsByQuestionId->get((int) $question->id);
            $chosenAnswer = strtoupper((string) ($attemptDetail['chosen'] ?? ''));

            $image = $this->questionPdfImage($question);

            if ($image) {
                $writer->addImage($image['data'], $image['width'], $image['height']);
            }

            foreach ($question->multipleChoiceAnswers() as $answer) {
                $isCorrect = strtoupper((string) $answer['id']) === strtoupper((string) $question->correct_option);
                $suffixes = [];

                if ($withAnswers && $isCorrect) {
                    $suffixes[] = 'Correct';
                }

                if ($chosenAnswer !== '' && strtoupper((string) $answer['id']) === $chosenAnswer) {
                    $suffixes[] = 'Your answer';
                }

                $suffix = $suffixes === [] ? '' : ' ('.implode(', ', $suffixes).')';
                $writer->addText($answer['id'].'. '.$answer['answer'].$suffix, 18);
            }

            if ($withAnswers && $attemptDetail) {
                $result = ! empty($attemptDetail['correct']) ? 'Correct' : 'Incorrect';
                $chosen = $attemptDetail['chosen'] ?? null;
                $writer->addText(
                    'Result: '.$result.' - Your answer: '.($chosen ?: 'Not answered').' - Correct answer: '.($attemptDetail['correct_option'] ?? $question->correct_option),
                    18
                );
            }

            if ($withAnswers && $question->explanation) {
                $writer->addText('Explanation: '.$question->explanation, 18);
            }

            $writer->space(8);
        }

        return $writer->output();
    }

    private function questionPdfImage($question): ?array
    {
        $bytes = $this->questionImageBytes($question->image);
        $image = $bytes ? $this->jpegImageData($bytes) : null;

        if ($image) {
            return $image;
        }

        if ($question->category === 'signs') {
            return $this->trafficSignImageData($question);
        }

        return null;
    }

    private function questionImageBytes(?string $image): ?string
    {
        if (! $image) {
            return null;
        }

        $image = trim($image);

        if (str_starts_with($image, 'data:image/')) {
            $parts = explode(',', $image, 2);

            return isset($parts[1]) ? base64_decode($parts[1], true) ?: null : null;
        }

        if (str_starts_with($image, 'http://') || str_starts_with($image, 'https://') || str_starts_with($image, '//')) {
            return null;
        }

        $path = ltrim($image, '/');

        foreach (['storage/app/public/', 'public/storage/', 'storage/', 'app/public/'] as $prefix) {
            if (str_starts_with($path, $prefix)) {
                $path = substr($path, strlen($prefix));
                break;
            }
        }

        if (Storage::disk('public')->exists($path)) {
            return Storage::disk('public')->get($path);
        }

        foreach ([public_path($path), public_path('storage/'.$path), storage_path('app/public/'.$path)] as $candidate) {
            if (is_file($candidate)) {
                $bytes = file_get_contents($candidate);

                return $bytes === false ? null : $bytes;
            }
        }

        return null;
    }

    private function jpegImageData(string $bytes): ?array
    {
        $source = @imagecreatefromstring($bytes);

        if (! $source) {
            return null;
        }

        $width = imagesx($source);
        $height = imagesy($source);
        $canvas = imagecreatetruecolor($width, $height);
        $white = imagecolorallocate($canvas, 255, 255, 255);
        imagefilledrectangle($canvas, 0, 0, $width, $height, $white);
        imagecopy($canvas, $source, 0, 0, 0, 0, $width, $height);

        ob_start();
        imagejpeg($canvas, null, 88);
        $jpeg = ob_get_clean();

        imagedestroy($source);
        imagedestroy($canvas);

        if (! is_string($jpeg) || $jpeg === '') {
            return null;
        }

        return [
            'data' => $jpeg,
            'width' => $width,
            'height' => $height,
        ];
    }

    private function trafficSignImageData($question): ?array
    {
        $width = 640;
        $height = 360;
        $image = imagecreatetruecolor($width, $height);

        if (function_exists('imageantialias')) {
            imageantialias($image, true);
        }

        $color = fn (string $hex) => imagecolorallocate(
            $image,
            hexdec(substr($hex, 0, 2)),
            hexdec(substr($hex, 2, 2)),
            hexdec(substr($hex, 4, 2))
        );

        $bg = $color('f8fafc');
        $panel = $color('ffffff');
        $panelBorder = $color('d8dee7');
        $black = $color('111827');
        $white = $color('ffffff');
        $red = $color('d71920');
        $yellow = $color('ffd84d');
        $orange = $color('fb923c');
        $blue = $color('2563eb');
        $green = $color('15803d');
        $amber = $color('fbbf24');
        $gray = $color('374151');

        imagefilledrectangle($image, 0, 0, $width, $height, $bg);
        imagefilledrectangle($image, 32, 28, 608, 332, $panel);
        imagerectangle($image, 32, 28, 608, 332, $panelBorder);

        $fontPath = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
        $fontPath = function_exists('imagettftext') && is_file($fontPath) ? $fontPath : null;

        $centerText = function (string $text, int $size, int $centerX, int $centerY, int $textColor) use ($image, $fontPath) {
            if ($fontPath) {
                $box = imagettfbbox($size, 0, $fontPath, $text);

                if (is_array($box)) {
                    $textWidth = $box[2] - $box[0];
                    $textHeight = $box[1] - $box[7];
                    $x = (int) ($centerX - ($textWidth / 2) - $box[0]);
                    $y = (int) ($centerY + ($textHeight / 2) - $box[1]);
                    imagettftext($image, $size, 0, $x, $y, $textColor, $fontPath, $text);

                    return;
                }
            }

            $font = min(5, max(1, (int) round($size / 12)));
            $textWidth = imagefontwidth($font) * strlen($text);
            $textHeight = imagefontheight($font);
            imagestring($image, $font, (int) ($centerX - ($textWidth / 2)), (int) ($centerY - ($textHeight / 2)), $text, $textColor);
        };

        $diamond = function (int $fill) use ($image, $black) {
            imagefilledpolygon($image, [320, 50, 455, 180, 320, 310, 185, 180], $fill);
            imagesetthickness($image, 7);
            imagepolygon($image, [320, 50, 455, 180, 320, 310, 185, 180], $black);
            imagesetthickness($image, 1);
        };

        $noSymbol = function (string $label = '') use ($image, $black, $red, $white, $centerText) {
            imagefilledrectangle($image, 220, 70, 420, 290, $white);
            imagerectangle($image, 220, 70, 420, 290, $black);
            imagesetthickness($image, 12);
            imageellipse($image, 320, 180, 220, 220, $red);
            imageline($image, 248, 252, 392, 108, $red);
            imagesetthickness($image, 1);
            $centerText($label ?: 'NO', 28, 320, 180, $black);
        };

        match (TrafficSignSvg::kindForQuestion($question)) {
            'stop' => (function () use ($image, $red, $white, $centerText) {
                imagefilledpolygon($image, [274, 72, 366, 72, 431, 137, 431, 223, 366, 288, 274, 288, 209, 223, 209, 137], $red);
                imagesetthickness($image, 8);
                imagepolygon($image, [274, 72, 366, 72, 431, 137, 431, 223, 366, 288, 274, 288, 209, 223, 209, 137], $white);
                imagesetthickness($image, 1);
                $centerText('STOP', 50, 320, 180, $white);
            })(),
            'yield' => (function () use ($image, $red, $white, $centerText) {
                imagefilledpolygon($image, [320, 286, 178, 80, 462, 80], $red);
                imagefilledpolygon($image, [320, 252, 214, 98, 426, 98], $white);
                $centerText('YIELD', 28, 320, 150, $red);
            })(),
            'do-not-enter' => (function () use ($image, $red, $white, $centerText) {
                imagefilledellipse($image, 320, 180, 224, 224, $red);
                imagefilledrectangle($image, 228, 154, 412, 206, $white);
                $centerText('DO NOT ENTER', 17, 320, 242, $white);
            })(),
            'speed-limit' => (function () use ($image, $black, $white, $centerText) {
                imagefilledrectangle($image, 228, 70, 412, 290, $white);
                imagerectangle($image, 228, 70, 412, 290, $black);
                $centerText('MAXIMUM', 19, 320, 126, $black);
                $centerText('50', 74, 320, 212, $black);
            })(),
            'two-way' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagesetthickness($image, 16);
                imageline($image, 282, 248, 282, 116, $black);
                imageline($image, 282, 116, 250, 148, $black);
                imageline($image, 282, 116, 314, 148, $black);
                imageline($image, 358, 112, 358, 244, $black);
                imageline($image, 358, 244, 326, 212, $black);
                imageline($image, 358, 244, 390, 212, $black);
                imagesetthickness($image, 1);
            })(),
            'construction' => (function () use ($diamond, $orange, $black, $centerText) {
                $diamond($orange);
                $centerText('WORK', 34, 320, 168, $black);
                $centerText('ZONE', 34, 320, 208, $black);
            })(),
            'hospital' => (function () use ($image, $blue, $white, $centerText) {
                imagefilledrectangle($image, 218, 70, 422, 290, $blue);
                $centerText('H', 130, 320, 180, $white);
            })(),
            'shared-path' => (function () use ($image, $blue, $white) {
                imagefilledrectangle($image, 210, 70, 430, 290, $blue);
                imagefilledellipse($image, 276, 128, 34, 34, $white);
                imagesetthickness($image, 13);
                imageline($image, 276, 150, 276, 210, $white);
                imageline($image, 276, 178, 244, 204, $white);
                imageline($image, 276, 178, 310, 204, $white);
                imageline($image, 276, 210, 244, 264, $white);
                imageline($image, 276, 210, 310, 264, $white);
                imageellipse($image, 366, 224, 62, 62, $white);
                imageellipse($image, 304, 224, 62, 62, $white);
                imageline($image, 304, 224, 342, 170, $white);
                imageline($image, 342, 170, 366, 224, $white);
                imageline($image, 304, 224, 366, 224, $white);
                imagesetthickness($image, 1);
            })(),
            'steep-hill' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagefilledpolygon($image, [235, 238, 420, 238, 235, 142], $black);
                imagefilledrectangle($image, 266, 158, 332, 194, $yellow);
                imagefilledellipse($image, 284, 203, 22, 22, $yellow);
                imagefilledellipse($image, 334, 203, 22, 22, $yellow);
            })(),
            'no-u-turn' => $noSymbol('U-TURN'),
            'guide' => (function () use ($image, $green, $white, $centerText) {
                imagefilledrectangle($image, 170, 92, 470, 268, $green);
                $centerText('EXIT 12 ->', 32, 320, 180, $white);
            })(),
            'pedestrian' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagefilledellipse($image, 320, 124, 36, 36, $black);
                imagesetthickness($image, 17);
                imageline($image, 320, 146, 302, 200, $black);
                imageline($image, 320, 154, 362, 196, $black);
                imageline($image, 358, 196, 392, 204, $black);
                imageline($image, 304, 198, 260, 258, $black);
                imageline($image, 304, 198, 366, 264, $black);
                imagesetthickness($image, 1);
            })(),
            'no-snowmobile' => $noSymbol('SNOW'),
            'curve-left' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagesetthickness($image, 22);
                imageline($image, 360, 254, 360, 168, $black);
                imagearc($image, 312, 168, 96, 96, 180, 270, $black);
                imageline($image, 312, 120, 260, 120, $black);
                imagesetthickness($image, 1);
                imagefilledpolygon($image, [260, 120, 300, 88, 300, 152], $black);
            })(),
            'merge' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagesetthickness($image, 18);
                imageline($image, 292, 258, 292, 100, $black);
                imageline($image, 292, 100, 260, 134, $black);
                imageline($image, 292, 100, 324, 134, $black);
                imageline($image, 382, 248, 356, 206, $black);
                imageline($image, 356, 206, 292, 152, $black);
                imagesetthickness($image, 1);
            })(),
            'no-left-turn' => $noSymbol('LEFT'),
            'amber-light' => (function () use ($image, $black, $amber, $gray) {
                imagefilledrectangle($image, 268, 56, 372, 304, $black);
                imagefilledellipse($image, 320, 104, 60, 60, $gray);
                imagefilledellipse($image, 320, 180, 76, 76, $amber);
                imagefilledellipse($image, 320, 256, 60, 60, $gray);
            })(),
            'railway' => (function () use ($image, $black, $white, $centerText) {
                imagesetthickness($image, 42);
                imageline($image, 218, 82, 422, 278, $black);
                imageline($image, 422, 82, 218, 278, $black);
                imagesetthickness($image, 30);
                imageline($image, 218, 82, 422, 278, $white);
                imageline($image, 422, 82, 218, 278, $white);
                imagesetthickness($image, 1);
                $centerText('RAIL', 26, 250, 116, $black);
                $centerText('ROAD', 26, 390, 246, $black);
            })(),
            'winding-road' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagesetthickness($image, 20);
                $points = [[344, 274], [376, 240], [360, 210], [316, 190], [284, 164], [306, 130], [352, 106], [356, 70]];
                for ($i = 0, $count = count($points) - 1; $i < $count; $i++) {
                    imageline($image, $points[$i][0], $points[$i][1], $points[$i + 1][0], $points[$i + 1][1], $black);
                }
                imagesetthickness($image, 1);
            })(),
            'deer' => (function () use ($image, $diamond, $yellow, $black) {
                $diamond($yellow);
                imagesetthickness($image, 12);
                imageline($image, 248, 214, 306, 166, $black);
                imageline($image, 306, 166, 362, 170, $black);
                imageline($image, 362, 170, 404, 136, $black);
                imageline($image, 306, 166, 334, 258, $black);
                imageline($image, 362, 170, 398, 258, $black);
                imageline($image, 286, 184, 250, 258, $black);
                imageline($image, 326, 164, 300, 112, $black);
                imageline($image, 382, 156, 410, 112, $black);
                imageline($image, 410, 112, 444, 98, $black);
                imagefilledellipse($image, 408, 130, 18, 18, $black);
                imagesetthickness($image, 1);
            })(),
            'no-parking' => $noSymbol('P'),
            'lane-open' => (function () use ($image, $black, $white) {
                imagefilledrectangle($image, 202, 58, 438, 302, $black);
                imagesetthickness($image, 26);
                imageline($image, 320, 96, 320, 238, $white);
                imageline($image, 320, 238, 272, 190, $white);
                imageline($image, 320, 238, 368, 190, $white);
                imagesetthickness($image, 1);
            })(),
            'accessible' => (function () use ($image, $blue, $white) {
                imagefilledrectangle($image, 220, 70, 420, 290, $blue);
                imagefilledellipse($image, 320, 122, 48, 48, $white);
                imagesetthickness($image, 18);
                imageline($image, 320, 152, 320, 206, $white);
                imageline($image, 320, 206, 376, 206, $white);
                imageline($image, 294, 180, 350, 180, $white);
                imagearc($image, 324, 224, 96, 86, 10, 330, $white);
                imagesetthickness($image, 1);
            })(),
            default => (function () use ($diamond, $yellow, $black, $centerText) {
                $diamond($yellow);
                $centerText('!', 68, 320, 166, $black);
                $centerText('WARNING', 28, 320, 220, $black);
            })(),
        };

        ob_start();
        imagejpeg($image, null, 88);
        $jpeg = ob_get_clean();
        imagedestroy($image);

        if (! is_string($jpeg) || $jpeg === '') {
            return null;
        }

        return [
            'data' => $jpeg,
            'width' => $width,
            'height' => $height,
        ];
    }

    private function downloadHeaders(Quiz $quiz, string $suffix): array
    {
        $base = Str::slug(trim(($quiz->course?->province?->name ?? 'driver-tests').' '.$quiz->title));
        $filename = ($base ?: 'driver-tests-quiz').'-'.$suffix.'.pdf';

        return [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            'Cache-Control' => 'private, no-store',
        ];
    }
}
