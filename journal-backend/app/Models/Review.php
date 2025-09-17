<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Review model for manuscript reviews
 */
class Review extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'manuscript_id',
        'reviewer_id',
        'invitation_id',
        'recommendation',
        'comments_to_author',
        'comments_to_editor',
        'originality_score',
        'methodology_score',
        'clarity_score',
        'significance_score',
        'overall_score',
        'status',
        'submitted_at',
        'attachments',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'submitted_at' => 'datetime',
        'attachments' => 'array',
    ];

    // Status constants
    public const STATUS_DRAFT = 'draft';
    public const STATUS_SUBMITTED = 'submitted';

    // Recommendation constants
    public const RECOMMENDATION_ACCEPT = 'accept';
    public const RECOMMENDATION_MINOR_REVISION = 'minor_revision';
    public const RECOMMENDATION_MAJOR_REVISION = 'major_revision';
    public const RECOMMENDATION_REJECT = 'reject';

    /**
     * Get the manuscript being reviewed
     */
    public function manuscript()
    {
        return $this->belongsTo(Manuscript::class);
    }

    /**
     * Get the reviewer
     */
    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    /**
     * Get the invitation this review is responding to
     */
    public function invitation()
    {
        return $this->belongsTo(Invitation::class);
    }

    /**
     * Check if review is submitted
     */
    public function isSubmitted(): bool
    {
        return $this->status === self::STATUS_SUBMITTED;
    }

    /**
     * Check if review is still a draft
     */
    public function isDraft(): bool
    {
        return $this->status === self::STATUS_DRAFT;
    }

    /**
     * Submit the review
     */
    public function submit(): void
    {
        $this->update([
            'status' => self::STATUS_SUBMITTED,
            'submitted_at' => now(),
        ]);

        // Update manuscript status to reviewed if all invited reviewers have submitted
        $this->checkAndUpdateManuscriptStatus();

        // Create notification for editor
        $this->createSubmissionNotification();
    }

    /**
     * Check if all reviews are submitted and update manuscript status
     */
    private function checkAndUpdateManuscriptStatus(): void
    {
        $manuscript = $this->manuscript;
        $acceptedInvitations = $manuscript->acceptedInvitations()->count();
        $submittedReviews = $manuscript->submittedReviews()->count();

        if ($acceptedInvitations > 0 && $acceptedInvitations === $submittedReviews) {
            $manuscript->updateStatus(Manuscript::STATUS_REVIEWED);
        }
    }

    /**
     * Create notification when review is submitted
     */
    private function createSubmissionNotification(): void
    {
        $manuscript = $this->manuscript;
        $reviewer = $this->reviewer;
        
        // Notify the manuscript's editor
        if ($manuscript->current_editor_id) {
            Notification::create([
                'user_id' => $manuscript->current_editor_id,
                'type' => 'review_submitted',
                'title' => 'Review Submitted',
                'message' => "{$reviewer->name} has submitted a review for '{$manuscript->title}'",
                'payload' => [
                    'review_id' => $this->id,
                    'manuscript_id' => $manuscript->id,
                    'recommendation' => $this->recommendation,
                ],
                'action_url' => "/manuscripts/{$manuscript->id}",
                'priority' => 'high',
            ]);
        }
    }

    /**
     * Get average score from all scoring fields
     */
    public function getAverageScoreAttribute(): float
    {
        $scores = array_filter([
            $this->originality_score,
            $this->methodology_score,
            $this->clarity_score,
            $this->significance_score,
        ]);

        return empty($scores) ? 0 : round(array_sum($scores) / count($scores), 2);
    }

    /**
     * Get formatted recommendation for display
     */
    public function getFormattedRecommendationAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->recommendation));
    }

    /**
     * Get recommendation color for UI
     */
    public function getRecommendationColorAttribute(): string
    {
        return match($this->recommendation) {
            self::RECOMMENDATION_ACCEPT => 'green',
            self::RECOMMENDATION_MINOR_REVISION => 'yellow',
            self::RECOMMENDATION_MAJOR_REVISION => 'orange',
            self::RECOMMENDATION_REJECT => 'red',
            default => 'gray'
        };
    }

    /**
     * Scope to get only submitted reviews
     */
    public function scopeSubmitted($query)
    {
        return $query->where('status', self::STATUS_SUBMITTED);
    }

    /**
     * Scope to get only draft reviews
     */
    public function scopeDraft($query)
    {
        return $query->where('status', self::STATUS_DRAFT);
    }
}
