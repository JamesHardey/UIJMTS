<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Publication model for published manuscripts
 */
class Publication extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'manuscript_id',
        'journal_id',
        'volume',
        'issue',
        'page_start',
        'page_end',
        'doi',
        'publication_date',
        'published_at',
        'pdf_path',
        'citation_formats',
        'download_count',
        'view_count',
        'is_open_access',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'publication_date' => 'date',
        'published_at' => 'datetime',
        'citation_formats' => 'array',
        'download_count' => 'integer',
        'view_count' => 'integer',
        'is_open_access' => 'boolean',
    ];

    /**
     * Get the published manuscript
     */
    public function manuscript()
    {
        return $this->belongsTo(Manuscript::class);
    }

    /**
     * Get the journal this was published in
     */
    public function journal()
    {
        return $this->belongsTo(Journal::class);
    }

    /**
     * Create a new publication from an accepted manuscript
     */
    public static function createFromManuscript(
        Manuscript $manuscript,
        string $volume,
        string $issue,
        string $doi = null,
        int $pageStart = null,
        int $pageEnd = null,
        string $pdfPath = null
    ): self {
        // Update manuscript status to published
        $manuscript->updateStatus(Manuscript::STATUS_PUBLISHED);

        // Create publication record
        $publication = self::create([
            'manuscript_id' => $manuscript->id,
            'journal_id' => $manuscript->journal_id,
            'volume' => $volume,
            'issue' => $issue,
            'page_start' => $pageStart,
            'page_end' => $pageEnd,
            'doi' => $doi,
            'publication_date' => now()->toDateString(),
            'published_at' => now(),
            'pdf_path' => $pdfPath ?: $manuscript->file_path,
            'citation_formats' => self::generateCitations($manuscript, $volume, $issue, $doi),
            'is_open_access' => true,
        ]);

        // Create notification for author
        $publication->createPublicationNotification();

        return $publication;
    }

    /**
     * Generate citation formats for the publication
     */
    private static function generateCitations(
        Manuscript $manuscript, 
        string $volume, 
        string $issue, 
        ?string $doi
    ): array {
        $authors = $manuscript->authors;
        $year = now()->year;
        $journal = $manuscript->journal;
        
        // Generate author string
        $authorNames = collect($authors)->pluck('name')->toArray();
        $authorString = match(count($authorNames)) {
            1 => $authorNames[0],
            2 => $authorNames[0] . ' & ' . $authorNames[1],
            default => $authorNames[0] . ' et al.'
        };

        // APA Citation
        $apaCitation = "{$authorString} ({$year}). {$manuscript->title}. {$journal->name}, {$volume}({$issue})";
        if ($doi) {
            $apaCitation .= ". https://doi.org/{$doi}";
        }

        // MLA Citation
        $mlaCitation = "{$authorString}. \"{$manuscript->title}.\" {$journal->name} {$volume}.{$issue} ({$year})";
        if ($doi) {
            $mlaCitation .= ". Web. https://doi.org/{$doi}";
        }

        // Chicago Citation
        $chicagoCitation = "{$authorString}. \"{$manuscript->title}.\" {$journal->name} {$volume}, no. {$issue} ({$year})";
        if ($doi) {
            $chicagoCitation .= ". https://doi.org/{$doi}";
        }

        return [
            'apa' => $apaCitation,
            'mla' => $mlaCitation,
            'chicago' => $chicagoCitation,
        ];
    }

    /**
     * Create notification when manuscript is published
     */
    private function createPublicationNotification(): void
    {
        $manuscript = $this->manuscript;
        
        Notification::create([
            'user_id' => $manuscript->submitter_id,
            'type' => 'manuscript_published',
            'title' => 'Manuscript Published',
            'message' => "Your manuscript '{$manuscript->title}' has been published in {$this->journal->name}",
            'payload' => [
                'publication_id' => $this->id,
                'manuscript_id' => $manuscript->id,
                'doi' => $this->doi,
                'volume' => $this->volume,
                'issue' => $this->issue,
            ],
            'action_url' => "/publications/{$this->id}",
            'priority' => 'high',
        ]);
    }

    /**
     * Increment download count
     */
    public function incrementDownloadCount(): void
    {
        $this->increment('download_count');
    }

    /**
     * Increment view count
     */
    public function incrementViewCount(): void
    {
        $this->increment('view_count');
    }

    /**
     * Get page range string
     */
    public function getPageRangeAttribute(): string
    {
        if ($this->page_start && $this->page_end) {
            return "{$this->page_start}-{$this->page_end}";
        }
        
        return $this->page_start ? (string) $this->page_start : '';
    }

    /**
     * Get formatted volume and issue
     */
    public function getVolumeIssueAttribute(): string
    {
        return "Vol. {$this->volume}, No. {$this->issue}";
    }

    /**
     * Get full citation in APA format
     */
    public function getCitationAttribute(): string
    {
        return $this->citation_formats['apa'] ?? 'Citation not available';
    }

    /**
     * Get publication URL
     */
    public function getUrlAttribute(): string
    {
        return $this->doi ? "https://doi.org/{$this->doi}" : url("/publications/{$this->id}");
    }

    /**
     * Scope for recent publications
     */
    public function scopeRecent($query, int $days = 30)
    {
        return $query->where('published_at', '>=', now()->subDays($days));
    }

    /**
     * Scope for publications by journal
     */
    public function scopeByJournal($query, Journal $journal)
    {
        return $query->where('journal_id', $journal->id);
    }

    /**
     * Scope for open access publications
     */
    public function scopeOpenAccess($query)
    {
        return $query->where('is_open_access', true);
    }
}
