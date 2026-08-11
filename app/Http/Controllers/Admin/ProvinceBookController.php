<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Province;
use App\Models\ProvinceBook;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProvinceBookController extends Controller
{
    /**
     * BC-only: Show British Columbia book management.
     */
    public function index()
    {
        $bc = Province::ensureBritishColumbia();
        $bc->load('book.uploader');

        $bookData = null;
        if ($bc->book) {
            $bookData = [
                'id' => $bc->book->id,
                'title' => $bc->book->title,
                'originalFilename' => $bc->book->original_filename,
                'sizeLabel' => $this->formatSize($bc->book->file_size),
                'uploadedAt' => $bc->book->updated_at?->toDateString(),
                'uploadedBy' => $bc->book->uploader?->name,
                'coverImageUrl' => $bc->book->cover_image_path ? route('books.cover') : null,
                'coverOriginalFilename' => $bc->book->cover_original_filename,
                'coverSizeLabel' => $this->formatSize($bc->book->cover_file_size),
                'cheatsheetOriginalFilename' => $bc->book->cheatsheet_original_filename,
                'cheatsheetSizeLabel' => $this->formatSize($bc->book->cheatsheet_file_size),
            ];
        }

        return Inertia::render('admin/ProvinceBooks', [
            'province' => [
                'id' => $bc->id,
                'name' => $bc->name,
                'slug' => $bc->slug,
                'code' => $bc->code,
                'book' => $bookData,
            ],
        ]);
    }

    /**
     * Store/update BC book.
     */
    public function store(Request $request)
    {
        $bc = Province::ensureBritishColumbia();

        $data = $request->validate([
            'title' => 'nullable|string|max:255',
            'book' => 'nullable|file|mimes:pdf|max:51200',
            'cover_image' => 'nullable|image|max:5120',
            'cheatsheet' => 'nullable|file|mimes:pdf|max:51200',
        ]);

        $file = $request->file('book');
        $coverImage = $request->file('cover_image');
        $cheatsheet = $request->file('cheatsheet');
        $existingBook = ProvinceBook::where('province_id', $bc->id)->first();

        if (! $existingBook && ! $file) {
            return redirect()
                ->back()
                ->withErrors(['book' => 'Upload a PDF book before adding a cover image or cheatsheet.'])
                ->withInput();
        }

        $bookData = [
            'uploaded_by' => $request->user()?->id,
            'title' => $data['title'] ?: ($existingBook?->title ?: 'British Columbia Driver Book'),
        ];

        if ($file) {
            if ($existingBook) {
                Storage::disk('local')->delete($existingBook->file_path);
            }

            $bookData += [
                'file_path' => $file->store('province-books', 'local'),
                'original_filename' => $file->getClientOriginalName(),
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ];
        }

        if ($coverImage) {
            if ($existingBook?->cover_image_path) {
                Storage::disk('local')->delete($existingBook->cover_image_path);
            }

            $bookData += [
                'cover_image_path' => $coverImage->store('province-book-covers', 'local'),
                'cover_original_filename' => $coverImage->getClientOriginalName(),
                'cover_mime_type' => $coverImage->getClientMimeType(),
                'cover_file_size' => $coverImage->getSize(),
            ];
        }

        if ($cheatsheet) {
            if ($existingBook?->cheatsheet_file_path) {
                Storage::disk('local')->delete($existingBook->cheatsheet_file_path);
            }

            $bookData += [
                'cheatsheet_file_path' => $cheatsheet->store('province-book-cheatsheets', 'local'),
                'cheatsheet_original_filename' => $cheatsheet->getClientOriginalName(),
                'cheatsheet_mime_type' => $cheatsheet->getClientMimeType(),
                'cheatsheet_file_size' => $cheatsheet->getSize(),
            ];
        }

        if (! $file && $existingBook) {
            $bookData += [
                'file_path' => $existingBook->file_path,
                'original_filename' => $existingBook->original_filename,
                'mime_type' => $existingBook->mime_type,
                'file_size' => $existingBook->file_size,
            ];
        }

        ProvinceBook::updateOrCreate(
            ['province_id' => $bc->id],
            $bookData
        );

        return redirect()->back()->with('success', 'British Columbia book saved.');
    }

    /**
     * Delete BC book.
     */
    public function destroy(ProvinceBook $provinceBook)
    {
        Storage::disk('local')->delete($provinceBook->file_path);

        if ($provinceBook->cover_image_path) {
            Storage::disk('local')->delete($provinceBook->cover_image_path);
        }

        if ($provinceBook->cheatsheet_file_path) {
            Storage::disk('local')->delete($provinceBook->cheatsheet_file_path);
        }

        $provinceBook->delete();

        return redirect()->back()->with('success', 'British Columbia book removed.');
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
