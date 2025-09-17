<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Invitation model for reviewer invitations
 */
class Invitation extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'manuscript_id',
        'reviewer_id',
        'invited_by',
        'status',
        'invitation_message',
        'response_message',
        'invited_at',
        'responded_at',
        'due_date',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'invited_at' => 'datetime',
        'responded_at' => 'datetime',
        'due_date' => 'date',
    ];

    // Status constants
    public const STATUS_PENDING = 'pending';
    public const STATUS_ACCEPTED = 'accepted';
    public const STATUS_DECLINED = 'declined';

    /**
     * Get the manuscript this invitation is for
     */
    public function manuscript()
    {
        return $this->belongsTo(Manuscript::class);
    }

    /**
     * Get the reviewer invited
     */
    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    /**
     * Get the editor who sent the invitation
     */
    public function invitedBy()
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    /**
     * Get the review associated with this invitation (if accepted and submitted)
     */
    public function review()
    {
        return $this->hasOne(Review::class);
    }

    /**
     * Check if invitation is pending
     */
    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    /**
     * Check if invitation was accepted
     */
    public function isAccepted(): bool
    {
        return $this->status === self::STATUS_ACCEPTED;
    }

    /**
     * Check if invitation was declined
     */
    public function isDeclined(): bool
    {
        return $this->status === self::STATUS_DECLINED;
    }

    /**
     * Accept the invitation
     */
    public function accept(string $responseMessage = null): void
    {
        $this->update([
            'status' => self::STATUS_ACCEPTED,
            'response_message' => $responseMessage,
            'responded_at' => now(),
        ]);

        // Update manuscript status if needed
        $this->manuscript->updateStatus(Manuscript::STATUS_UNDER_REVIEW);

        // Create notification for editor
        $this->createResponseNotification('accepted');
    }

    /**
     * Decline the invitation
     */
    public function decline(string $responseMessage = null): void
    {
        $this->update([
            'status' => self::STATUS_DECLINED,
            'response_message' => $responseMessage,
            'responded_at' => now(),
        ]);

        // Create notification for editor
        $this->createResponseNotification('declined');
    }

    /**
     * Create notification when reviewer responds
     */
    private function createResponseNotification(string $response): void
    {
        $manuscript = $this->manuscript;
        $reviewer = $this->reviewer;
        
        Notification::create([
            'user_id' => $this->invited_by,
            'type' => 'invitation_responded',
            'title' => 'Review Invitation Response',
            'message' => "{$reviewer->name} has {$response} the review invitation for '{$manuscript->title}'",
            'payload' => [
                'invitation_id' => $this->id,
                'manuscript_id' => $manuscript->id,
                'response' => $response,
            ],
            'action_url' => "/manuscripts/{$manuscript->id}",
            'priority' => 'high',
        ]);
    }

    /**
     * Check if invitation is overdue
     */
    public function isOverdue(): bool
    {
        return $this->due_date && $this->due_date->isPast() && $this->isPending();
    }

    /**
     * Get formatted status for display
     */
    public function getFormattedStatusAttribute(): string
    {
        return ucfirst($this->status);
    }
}
