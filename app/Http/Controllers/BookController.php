<?php

namespace App\Http\Controllers;

use App\Models\Province;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BookController extends Controller
{
    /**
     * BC-only: Show British Columbia book page.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $isPremiumUser = (bool) ($user?->hasActiveSubscription());
        $bc = Province::ensureBritishColumbia();
        $bc->load('book');

        $bookPayload = $this->provincePayload($bc, $user, $isPremiumUser);

        return Inertia::render('Books', [
            'province' => $bookPayload,
            'isAuthenticated' => (bool) $user,
            'isPremiumUser' => $isPremiumUser,
            'loginUrl' => route('login', [
                'redirect' => route('books.index'),
            ]),
            'packagesUrl' => route('packages'),
        ]);
    }

    /**
     * Download BC driver book.
     */
    public function download(Request $request)
    {
        $user = $request->user();
        $bc = Province::ensureBritishColumbia();

        if (! $user) {
            return redirect()->route('login', [
                'redirect' => route('books.index'),
            ]);
        }

        if ($user->is_blocked) {
            return redirect()->route('home')->with('error', 'Your account has been blocked.');
        }

        if (! $user->hasActiveSubscription()) {
            return redirect()
                ->route('packages')
                ->with('message', 'BC books require a Premium subscription.');
        }

        if ($user->province_id !== $bc->id) {
            return redirect()
                ->route('books.index')
                ->with('error', 'You can only access British Columbia books.');
        }

        $book = $bc->book;

        if (! $book || ! Storage::disk('local')->exists($book->file_path)) {
            abort(404);
        }

        return response()->download(
            Storage::disk('local')->path($book->file_path),
            $book->original_filename ?: $book->title.'.pdf',
            array_filter(['Content-Type' => $book->mime_type ?: 'application/pdf'])
        );
    }

    /**
     * Download BC driver book cheatsheet.
     */
    public function downloadCheatsheet(Request $request)
    {
        $user = $request->user();
        $bc = Province::ensureBritishColumbia();

        if (! $user) {
            return redirect()->route('login', [
                'redirect' => route('books.index'),
            ]);
        }

        if ($user->is_blocked) {
            return redirect()->route('home')->with('error', 'Your account has been blocked.');
        }

        if (! $user->hasActiveSubscription()) {
            return redirect()
                ->route('packages')
                ->with('message', 'BC cheatsheets require a Premium subscription.');
        }

        if ($user->province_id !== $bc->id) {
            return redirect()
                ->route('books.index')
                ->with('error', 'You can only access British Columbia cheatsheets.');
        }

        $book = $bc->book;

        if (! $book || ! $book->cheatsheet_file_path || ! Storage::disk('local')->exists($book->cheatsheet_file_path)) {
            abort(404);
        }

        return response()->download(
            Storage::disk('local')->path($book->cheatsheet_file_path),
            $book->cheatsheet_original_filename ?: $book->title.' Cheatsheet.pdf',
            array_filter(['Content-Type' => $book->cheatsheet_mime_type ?: 'application/pdf'])
        );
    }

    /**
     * Show BC book cover image.
     */
    public function cover()
    {
        $bc = Province::ensureBritishColumbia();
        $book = $bc->book;

        if (! $book || ! $book->cover_image_path || ! Storage::disk('local')->exists($book->cover_image_path)) {
            abort(404);
        }

        return response()->file(Storage::disk('local')->path($book->cover_image_path), [
            'Cache-Control' => 'public, max-age=86400',
            'Content-Type' => $book->cover_mime_type ?: 'image/jpeg',
        ]);
    }

    private function provincePayload(Province $province, $user, bool $isPremiumUser): array
    {
        $book = $province->book;
        $provinceAllowed = $user?->province_id && $user->province_id === $province->id;
        $hasBook = (bool) $book;
        $canAccess = $hasBook && $provinceAllowed && $isPremiumUser;

        $lockedReason = null;

        if (! $hasBook) {
            $lockedReason = 'missing';
        } elseif (! $user) {
            $lockedReason = 'login';
        } elseif (! $isPremiumUser) {
            $lockedReason = 'premium';
        }

        return [
            'id' => $province->id,
            'name' => $province->name,
            'slug' => $province->slug,
            'code' => $province->code,
            'hasBook' => $hasBook,
            'canAccess' => $canAccess,
            'lockedReason' => $lockedReason,
            'downloadUrl' => $canAccess ? route('books.download') : null,
            'cheatsheetDownloadUrl' => ($canAccess && $book && $book->cheatsheet_file_path) ? route('books.download-cheatsheet') : null,
            'book' => $book ? [
                'id' => $book->id,
                'title' => $book->title,
                'originalFilename' => $book->original_filename,
                'sizeLabel' => $this->formatSize($book->file_size),
                'uploadedAt' => $book->updated_at?->toDateString(),
                'coverImageUrl' => $book->cover_image_path ? route('books.cover') : null,
                'cheatsheetOriginalFilename' => $book->cheatsheet_original_filename,
                'cheatsheetSizeLabel' => $this->formatSize($book->cheatsheet_file_size),
            ] : null,
        ];
    }

    private function formatSize(?int $bytes): ?string
    {
        if (! $bytes) {
            return null;
        }

        if ($bytes >= 1048576) {
            return round($bytes / 1048576, 1).' MB';
        }

        return round($bytes / 1024, 1).' KB';
    }
}
