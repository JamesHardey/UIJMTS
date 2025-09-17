<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Manuscript model representing submitted journal articles
 */
class Manuscript extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'title',
        'abstract',
        'keywords',
        'authors',
        'submitter_id',
        'journal_id',
        'file_path',
        'file_original_name',
        'status',
        'current_editor_id',
        'submission_date',
        'submission_notes',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'keywords' => 'array',
        'authors' => 'array',
        'submission_date' => 'date',
    ];

    // Status constants
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_UNDER_REVIEW = 'under_review';
    public const STATUS_REVIEWED = 'reviewed';
    public const STATUS_ACCEPTED = 'accepted';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_REVISION_REQUIRED = 'revision_required';
    public const STATUS_PUBLISHED = 'published';

    /**
     * Get the submitter (author who submitted the manuscript)
     */
    public function submitter()
    {
        return $this->belongsTo(User::class, 'submitter_id');
    }

    /**
     * Get the journal this manuscript was submitted to
     */
    public function journal()
    {
        return $this->belongsTo(Journal::class);
    }

    /**
     * Get the current editor assigned to this manuscript
     */
    public function currentEditor()
    {
        return $this->belongsTo(User::class, 'current_editor_id');
    }

    /**
     * Get all invitations for this manuscript
     */
    public function invitations()
    {
        return $this->hasMany(Invitation::class);
    }

    /**
     * Get all reviews for this manuscript
     */
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Get all editorial decisions for this manuscript
     */
    public function decisions()
    {
        return $this->hasMany(Decision::class)->orderBy('created_at', 'desc');
    }

    /**
     * Get the latest editorial decision
     */
    public function latestDecision()
    {
        return $this->hasOne(Decision::class)->latest();
    }

    /**
     * Get the publication record if published
     */
    public function publication()
    {
        return $this->hasOne(Publication::class);
    }

    /**
     * Check if manuscript has been assigned to an editor
     */
    public function isAssigned(): bool
    {
        return !is_null($this->current_editor_id);
    }

    /**
     * Check if manuscript is under review
     */
    public function isUnderReview(): bool
    {
        return $this->status === self::STATUS_UNDER_REVIEW;
    }

    /**
     * Check if manuscript is published
     */
    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }

    /**
     * Get accepted invitations for this manuscript
     */
    public function acceptedInvitations()
    {
        return $this->invitations()->where('status', 'accepted');
    }

    /**
     * Get submitted reviews for this manuscript
     */
    public function submittedReviews()
    {
        return $this->reviews()->where('status', 'submitted');
    }

    /**
     * Update manuscript status and notify stakeholders
     */
    public function updateStatus(string $status, ?User $editor = null): void
    {
        $oldStatus = $this->status;
        $this->update(['status' => $status]);

        // Create notification for status change
        $this->createStatusChangeNotification($oldStatus, $status, $editor);
    }

    /**
     * Create notification for status changes
     */
    private function createStatusChangeNotification(string $oldStatus, string $newStatus, ?User $editor): void
    {
        $message = "Your manuscript '{$this->title}' status changed from {$oldStatus} to {$newStatus}";
        
        if ($editor) {
            $message .= " by {$editor->name}";
        }

        Notification::create([
            'user_id' => $this->submitter_id,
            'type' => 'manuscript_status_changed',
            'title' => 'Manuscript Status Updated',
            'message' => $message,
            'payload' => [
                'manuscript_id' => $this->id,
                'old_status' => $oldStatus,
                'new_status' => $newStatus,
            ],
            'action_url' => "/manuscripts/{$this->id}",
        ]);
    }

    /**
     * Get formatted status for display
     */
    public function getFormattedStatusAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }

    /**
     * Get primary author name
     */
    public function getPrimaryAuthorAttribute(): string
    {
        $authors = $this->authors;
        return is_array($authors) && !empty($authors) ? $authors[0]['name'] : 'Unknown Author';
    }
}
