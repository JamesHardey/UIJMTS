<?php

namespace App\Http\Controllers;

use App\Models\Publication;
use App\Models\Manuscript;
use App\Models\Journal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * PublicationController handles manuscript publication workflow
 */
class PublicationController extends Controller
{
    /**
     * List publications with filtering and pagination
     */
    public function index(Request $request): JsonResponse
    {
        $query = Publication::query();

        // Filters
        if ($request->filled('journal_id')) {
            $query->where('journal_id', $request->input('journal_id'));
        }

        if ($request->filled('volume')) {
            $query->where('volume', $request->input('volume'));
        }

        if ($request->filled('issue')) {
            $query->where('issue', $request->input('issue'));
        }

        if ($request->filled('year')) {
            $query->whereYear('publication_date', $request->input('year'));
        }

        if ($request->filled('search')) {
            $term = '%' . $request->input('search') . '%';
            $query->whereHas('manuscript', function ($q) use ($term) {
                $q->where('title', 'like', $term)
                  ->orWhere('abstract', 'like', $term);
            });
        }

        $publications = $query->with(['manuscript.submitter', 'journal'])
            ->orderBy('publication_date', 'desc')
            ->paginate(15);

        return response()->json($publications);
    }

    /**
     * Create a new publication (publish manuscript)
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor() && !$user->isAdmin()) {
            abort(403, 'Only editors and administrators can publish manuscripts');
        }

        $validator = Validator::make($request->all(), [
            'manuscript_id' => 'required|exists:manuscripts,id',
            'journal_id' => 'required|exists:journals,id',
            'volume' => 'required|integer|min:1',
            'issue' => 'required|integer|min:1',
            'pages' => 'nullable|string|max:20',
            'doi' => 'nullable|string|max:100|unique:publications,doi',
            'publication_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $manuscript = Manuscript::findOrFail($request->manuscript_id);

        // Check if manuscript is ready for publication
        if ($manuscript->status !== Manuscript::STATUS_ACCEPTED) {
            return response()->json(['message' => 'Only accepted manuscripts can be published'], 422);
        }

        // Check if manuscript is already published
        if (Publication::where('manuscript_id', $manuscript->id)->exists()) {
            return response()->json(['message' => 'Manuscript is already published'], 422);
        }

        // Generate DOI if not provided
        $doi = $request->doi;
        if (!$doi) {
            $journal = Journal::findOrFail($request->journal_id);
            $doi = $this->generateDOI($journal, $request->volume, $request->issue, $manuscript);
        }

        $publication = Publication::create([
            'manuscript_id' => $request->manuscript_id,
            'journal_id' => $request->journal_id,
            'volume' => $request->volume,
            'issue' => $request->issue,
            'pages' => $request->pages,
            'doi' => $doi,
            'publication_date' => $request->publication_date,
            'download_count' => 0,
        ]);

        // Update manuscript status
        $manuscript->update(['status' => Manuscript::STATUS_PUBLISHED]);

        // Notify author
        $this->notifyAuthor($manuscript, $publication);

        return response()->json([
            'message' => 'Manuscript published successfully',
            'publication' => $publication->load(['manuscript', 'journal'])
        ], 201);
    }

    /**
     * Show publication details
     */
    public function show(Publication $publication, Request $request): JsonResponse
    {
        $publication->load(['manuscript.submitter', 'journal']);

        // Increment download count for public access
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            $publication->increment('download_count');
        }

        return response()->json($publication);
    }

    /**
     * Update publication details
     */
    public function update(Publication $publication, Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor() && !$user->isAdmin()) {
            abort(403, 'Only editors and administrators can update publications');
        }

        $validator = Validator::make($request->all(), [
            'volume' => 'sometimes|required|integer|min:1',
            'issue' => 'sometimes|required|integer|min:1',
            'pages' => 'nullable|string|max:20',
            'doi' => 'sometimes|nullable|string|max:100|unique:publications,doi,' . $publication->id,
            'publication_date' => 'sometimes|required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $publication->update($request->only(['volume', 'issue', 'pages', 'doi', 'publication_date']));

        return response()->json([
            'message' => 'Publication updated successfully',
            'publication' => $publication->load(['manuscript', 'journal'])
        ]);
    }

    /**
     * Delete publication (unpublish)
     */
    public function destroy(Publication $publication, Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            abort(403, 'Only administrators can unpublish manuscripts');
        }

        // Update manuscript status back to accepted
        $publication->manuscript->update(['status' => Manuscript::STATUS_ACCEPTED]);

        $publication->delete();

        return response()->json(['message' => 'Publication removed successfully']);
    }

    /**
     * Get publications by journal
     */
    public function byJournal(Journal $journal, Request $request): JsonResponse
    {
        $query = Publication::where('journal_id', $journal->id);

        // Filters
        if ($request->filled('volume')) {
            $query->where('volume', $request->input('volume'));
        }

        if ($request->filled('issue')) {
            $query->where('issue', $request->input('issue'));
        }

        $publications = $query->with(['manuscript.submitter'])
            ->orderBy('volume', 'desc')
            ->orderBy('issue', 'desc')
            ->orderBy('publication_date', 'desc')
            ->paginate(20);

        return response()->json([
            'journal' => $journal,
            'publications' => $publications
        ]);
    }

    /**
     * Get publication statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor() && !$user->isAdmin()) {
            abort(403, 'Access denied');
        }

        $stats = [
            'total_publications' => Publication::count(),
            'publications_this_year' => Publication::whereYear('publication_date', now()->year)->count(),
            'publications_this_month' => Publication::whereMonth('publication_date', now()->month)
                ->whereYear('publication_date', now()->year)
                ->count(),
            'total_downloads' => Publication::sum('download_count'),
            'by_journal' => Publication::selectRaw('journal_id, COUNT(*) as count')
                ->with('journal:id,name')
                ->groupBy('journal_id')
                ->get()
                ->map(function ($item) {
                    return [
                        'journal' => $item->journal->name,
                        'count' => $item->count
                    ];
                }),
            'by_year' => Publication::selectRaw('YEAR(publication_date) as year, COUNT(*) as count')
                ->groupBy('year')
                ->orderBy('year', 'desc')
                ->take(5)
                ->pluck('count', 'year'),
        ];

        return response()->json($stats);
    }

    /**
     * Get volume/issue structure for journal
     */
    public function volumeStructure(Journal $journal, Request $request): JsonResponse
    {
        $volumes = Publication::where('journal_id', $journal->id)
            ->selectRaw('volume, MAX(issue) as max_issue, COUNT(*) as article_count, MIN(publication_date) as first_published')
            ->groupBy('volume')
            ->orderBy('volume', 'desc')
            ->get();

        return response()->json([
            'journal' => $journal->only(['id', 'name', 'issn']),
            'volumes' => $volumes
        ]);
    }

    /**
     * Search publications (public endpoint)
     */
    public function search(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'q' => 'required|string|min:3',
            'journal_id' => 'nullable|exists:journals,id',
            'year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'author' => 'nullable|string|min:2',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Invalid search parameters', 'errors' => $validator->errors()], 422);
        }

        $query = Publication::query();
        $searchTerm = '%' . $request->input('q') . '%';

        $query->whereHas('manuscript', function ($q) use ($searchTerm, $request) {
            $q->where('title', 'like', $searchTerm)
              ->orWhere('abstract', 'like', $searchTerm)
              ->orWhereJsonContains('keywords', $request->input('q'));

            if ($request->filled('author')) {
                $authorTerm = '%' . $request->input('author') . '%';
                $q->where(function ($authorQuery) use ($authorTerm) {
                    $authorQuery->whereJsonContains('authors', $authorTerm)
                               ->orWhereHas('submitter', function ($submitterQuery) use ($authorTerm) {
                                   $submitterQuery->where('name', 'like', $authorTerm);
                               });
                });
            }
        });

        if ($request->filled('journal_id')) {
            $query->where('journal_id', $request->input('journal_id'));
        }

        if ($request->filled('year')) {
            $query->whereYear('publication_date', $request->input('year'));
        }

        $publications = $query->with(['manuscript.submitter', 'journal'])
            ->orderBy('publication_date', 'desc')
            ->paginate(10);

        return response()->json($publications);
    }

    /**
     * Download publication file
     */
    public function download(Publication $publication, Request $request)
    {
        $manuscript = $publication->manuscript;
        
        // Increment download count
        $publication->increment('download_count');

        return Storage::disk('public')->download($manuscript->file_path, 
            $this->generateDownloadFilename($publication));
    }

    /**
     * Get citation formats for publication
     */
    public function citation(Publication $publication, Request $request): JsonResponse
    {
        $format = $request->input('format', 'apa'); // apa, mla, chicago, bibtex

        $citations = $this->generateCitations($publication, $format);

        return response()->json([
            'publication' => $publication->load(['manuscript.submitter', 'journal']),
            'citations' => $citations
        ]);
    }

    /**
     * Generate DOI for publication
     */
    private function generateDOI(Journal $journal, int $volume, int $issue, Manuscript $manuscript): string
    {
        // Simple DOI generation - in production, integrate with CrossRef or similar
        $prefix = config('app.doi_prefix', '10.12345');
        $suffix = Str::slug($journal->name) . '.' . $volume . '.' . $issue . '.' . $manuscript->id;
        
        return $prefix . '/' . $suffix;
    }

    /**
     * Notify author about publication
     */
    private function notifyAuthor(Manuscript $manuscript, Publication $publication): void
    {
        $manuscript->submitter->notifications()->create([
            'type' => 'manuscript_published',
            'title' => 'Your manuscript has been published',
            'message' => "Your manuscript '{$manuscript->title}' has been published in {$publication->journal->name}.",
            'payload' => [
                'manuscript_id' => $manuscript->id,
                'publication_id' => $publication->id,
                'doi' => $publication->doi
            ],
            'priority' => 'high',
            'action_url' => "/publications/{$publication->id}"
        ]);
    }

    /**
     * Generate filename for download
     */
    private function generateDownloadFilename(Publication $publication): string
    {
        $manuscript = $publication->manuscript;
        $journal = $publication->journal;
        
        $filename = Str::slug($journal->name) . '_' . 
                   'v' . $publication->volume . '_' . 
                   'i' . $publication->issue . '_' .
                   Str::slug($manuscript->title);
        
        return $filename . '.pdf';
    }

    /**
     * Generate citation formats
     */
    private function generateCitations(Publication $publication, string $format): array
    {
        $manuscript = $publication->manuscript;
        $journal = $publication->journal;
        $authors = $manuscript->authors;
        $year = $publication->publication_date->year;

        $authorString = $this->formatAuthors($authors, $format);
        $title = $manuscript->title;
        $journalName = $journal->name;
        $volume = $publication->volume;
        $issue = $publication->issue;
        $doi = $publication->doi;

        $citations = [];

        switch ($format) {
            case 'apa':
                $citations['apa'] = "{$authorString} ({$year}). {$title}. {$journalName}, {$volume}({$issue}). https://doi.org/{$doi}";
                break;
            case 'mla':
                $citations['mla'] = "{$authorString} \"{$title}.\" {$journalName}, vol. {$volume}, no. {$issue}, {$year}, doi:{$doi}.";
                break;
            case 'chicago':
                $citations['chicago'] = "{$authorString} \"{$title}.\" {$journalName} {$volume}, no. {$issue} ({$year}). https://doi.org/{$doi}.";
                break;
            case 'bibtex':
                $key = Str::slug($authors[0]['name'] ?? 'unknown') . $year;
                $citations['bibtex'] = "@article{{$key},\n" .
                    "  title={{{$title}}},\n" .
                    "  author={{{$this->formatAuthorsBibtex($authors)}}},\n" .
                    "  journal={{{$journalName}}},\n" .
                    "  volume={{{$volume}}},\n" .
                    "  number={{{$issue}}},\n" .
                    "  year={{{$year}}},\n" .
                    "  doi={{{$doi}}}\n" .
                    "}";
                break;
        }

        return $citations;
    }

    /**
     * Format authors for citation
     */
    private function formatAuthors(array $authors, string $format): string
    {
        if (empty($authors)) return 'Unknown Author';

        $formatted = [];
        foreach ($authors as $author) {
            $name = $author['name'] ?? 'Unknown';
            if ($format === 'apa' && count($authors) > 1) {
                $formatted[] = $this->formatNameAPA($name);
            } else {
                $formatted[] = $name;
            }
        }

        if (count($formatted) > 2) {
            return implode(', ', array_slice($formatted, 0, -1)) . ', & ' . end($formatted);
        } elseif (count($formatted) === 2) {
            return $formatted[0] . ' & ' . $formatted[1];
        }

        return $formatted[0];
    }

    /**
     * Format name for APA style
     */
    private function formatNameAPA(string $name): string
    {
        $parts = explode(' ', trim($name));
        if (count($parts) < 2) return $name;

        $last = array_pop($parts);
        $initials = implode('. ', array_map(fn($part) => substr($part, 0, 1), $parts)) . '.';
        
        return $last . ', ' . $initials;
    }

    /**
     * Format authors for BibTeX
     */
    private function formatAuthorsBibtex(array $authors): string
    {
        if (empty($authors)) return 'Unknown Author';

        $names = array_map(fn($author) => $author['name'] ?? 'Unknown', $authors);
        return implode(' and ', $names);
    }
}
