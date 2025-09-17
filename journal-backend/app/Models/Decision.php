<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Decision model for editorial decisions
 */
class Decision extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'manuscript_id',
        'editor_id',
        'decision',
        'comments',
        'author_feedback',
        'decision_date',
        'revision_due_date',
        'is_final',
        'review_summary',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'decision_date' => 'datetime',
        'revision_due_date' => 'date',
        'is_final' => 'boolean',
        'review_summary' => 'array',
    ];

    // Decision constants
    public const DECISION_ACCEPT = 'accept';
    public const DECISION_MINOR_REVISION = 'minor_revision';
    public const DECISION_MAJOR_REVISION = 'major_revision';
    public const DECISION_REJECT = 'reject';
    public const DECISION_WITHDRAW = 'withdraw';

    /**
     * Get the manuscript this decision is for
     */
    public function manuscript()
    {
        return $this->belongsTo(Manuscript::class);
    }

    /**
     * Get the editor who made the decision
     */
    public function editor()
    {
        return $this->belongsTo(User::class, 'editor_id');
    }

    /**
     * Make a decision and update manuscript status
     */
    public static function makeDecision(
        Manuscript $manuscript, 
        User $editor, 
        string $decision, 
        string $comments, 
        ?string $authorFeedback = null,
        ?string $revisionDueDate = null,
        bool $isFinal = false
    ): self {
        // Create the decision record
        $decisionRecord = self::create([
            'manuscript_id' => $manuscript->id,
            'editor_id' => $editor->id,
            'decision' => $decision,
            'comments' => $comments,
            'author_feedback' => $authorFeedback,
            'decision_date' => now(),
            'revision_due_date' => $revisionDueDate,
            'is_final' => $isFinal,
            'review_summary' => self::generateReviewSummary($manuscript),
        ]);

        // Update manuscript status based on decision
        $manuscriptStatus = self::getManuscriptStatusFromDecision($decision);
        $manuscript->updateStatus($manuscriptStatus, $editor);

        // Create notifications
        $decisionRecord->createNotifications();

        return $decisionRecord;
    }

    /**
     * Generate a summary of all reviews for this manuscript
     */
    private static function generateReviewSummary(Manuscript $manuscript): array
    {
        $reviews = $manuscript->submittedReviews()->with('reviewer')->get();
        
        return $reviews->map(function ($review) {
            return [
                'reviewer_id' => $review->reviewer_id,
                'reviewer_name' => $review->reviewer->name,
                'recommendation' => $review->recommendation,
                'overall_score' => $review->overall_score,
                'average_score' => $review->average_score,
                'submitted_at' => $review->submitted_at->toISOString(),
            ];
        })->toArray();
    }

    /**
     * Get manuscript status from editorial decision
     */
    private static function getManuscriptStatusFromDecision(string $decision): string
    {
        return match($decision) {
            self::DECISION_ACCEPT => Manuscript::STATUS_ACCEPTED,
            self::DECISION_MINOR_REVISION, self::DECISION_MAJOR_REVISION => Manuscript::STATUS_REVISION_REQUIRED,
            self::DECISION_REJECT, self::DECISION_WITHDRAW => Manuscript::STATUS_REJECTED,
            default => Manuscript::STATUS_SUBMITTED
        };
    }

    /**
     * Create notifications for decision
     */
    private function createNotifications(): void
    {
        $manuscript = $this->manuscript;
        
        // Notify the author
        Notification::create([
            'user_id' => $manuscript->submitter_id,
            'type' => 'decision_made',
            'title' => 'Editorial Decision Made',
            'message' => "A decision has been made for your manuscript '{$manuscript->title}': {$this->formatted_decision}",
            'payload' => [
                'decision_id' => $this->id,
                'manuscript_id' => $manuscript->id,
                'decision' => $this->decision,
            ],
            'action_url' => "/manuscripts/{$manuscript->id}",
            'priority' => 'high',
        ]);

        // If revision required, also notify about due date
        if ($this->requiresRevision() && $this->revision_due_date) {
            Notification::create([
                'user_id' => $manuscript->submitter_id,
                'type' => 'revision_due',
                'title' => 'Revision Due Date',
                'message' => "Revision for '{$manuscript->title}' is due on {$this->revision_due_date->format('M d, Y')}",
                'payload' => [
                    'decision_id' => $this->id,
                    'manuscript_id' => $manuscript->id,
                    'due_date' => $this->revision_due_date->toISOString(),
                ],
                'action_url' => "/manuscripts/{$manuscript->id}/revise",
                'priority' => 'medium',
            ]);
        }
    }

    /**
     * Check if decision requires revision
     */
    public function requiresRevision(): bool
    {
        return in_array($this->decision, [
            self::DECISION_MINOR_REVISION,
            self::DECISION_MAJOR_REVISION
        ]);
    }

    /**
     * Check if decision is acceptance
     */
    public function isAcceptance(): bool
    {
        return $this->decision === self::DECISION_ACCEPT;
    }

    /**
     * Check if decision is rejection
     */
    public function isRejection(): bool
    {
        return in_array($this->decision, [self::DECISION_REJECT, self::DECISION_WITHDRAW]);
    }

    /**
     * Get formatted decision for display
     */
    public function getFormattedDecisionAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->decision));
    }

    /**
     * Get decision color for UI
     */
    public function getDecisionColorAttribute(): string
    {
        return match($this->decision) {
            self::DECISION_ACCEPT => 'green',
            self::DECISION_MINOR_REVISION => 'yellow',
            self::DECISION_MAJOR_REVISION => 'orange',
            self::DECISION_REJECT, self::DECISION_WITHDRAW => 'red',
            default => 'gray'
        };
    }

    /**
     * Check if revision is overdue
     */
    public function isRevisionOverdue(): bool
    {
        return $this->requiresRevision() 
            && $this->revision_due_date 
            && $this->revision_due_date->isPast()
            && $this->manuscript->status === Manuscript::STATUS_REVISION_REQUIRED;
    }
}
