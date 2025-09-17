<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Notification model for in-app and email notifications
 */
class Notification extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'type',
        'title',
        'message',
        'payload',
        'is_read',
        'email_sent',
        'email_sent_at',
        'action_url',
        'priority',
        'read_at',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'payload' => 'array',
        'is_read' => 'boolean',
        'email_sent' => 'boolean',
        'email_sent_at' => 'datetime',
        'read_at' => 'datetime',
    ];

    // Priority constants
    public const PRIORITY_LOW = 'low';
    public const PRIORITY_MEDIUM = 'medium';
    public const PRIORITY_HIGH = 'high';

    // Notification type constants
    public const TYPE_MANUSCRIPT_SUBMITTED = 'manuscript_submitted';
    public const TYPE_REVIEW_INVITATION = 'review_invitation';
    public const TYPE_INVITATION_RESPONDED = 'invitation_responded';
    public const TYPE_REVIEW_SUBMITTED = 'review_submitted';
    public const TYPE_DECISION_MADE = 'decision_made';
    public const TYPE_MANUSCRIPT_PUBLISHED = 'manuscript_published';
    public const TYPE_REVISION_DUE = 'revision_due';
    public const TYPE_MANUSCRIPT_STATUS_CHANGED = 'manuscript_status_changed';

    /**
     * Get the user this notification belongs to
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(): void
    {
        if (!$this->is_read) {
            $this->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }
    }

    /**
     * Mark notification as unread
     */
    public function markAsUnread(): void
    {
        $this->update([
            'is_read' => false,
            'read_at' => null,
        ]);
    }

    /**
     * Mark email as sent
     */
    public function markEmailAsSent(): void
    {
        $this->update([
            'email_sent' => true,
            'email_sent_at' => now(),
        ]);
    }

    /**
     * Get notification icon based on type
     */
    public function getIconAttribute(): string
    {
        return match($this->type) {
            self::TYPE_MANUSCRIPT_SUBMITTED => 'document-add',
            self::TYPE_REVIEW_INVITATION => 'mail',
            self::TYPE_INVITATION_RESPONDED => 'check-circle',
            self::TYPE_REVIEW_SUBMITTED => 'document-text',
            self::TYPE_DECISION_MADE => 'clipboard-check',
            self::TYPE_MANUSCRIPT_PUBLISHED => 'academic-cap',
            self::TYPE_REVISION_DUE => 'clock',
            self::TYPE_MANUSCRIPT_STATUS_CHANGED => 'refresh',
            default => 'bell'
        };
    }

    /**
     * Get notification color based on priority
     */
    public function getColorAttribute(): string
    {
        return match($this->priority) {
            self::PRIORITY_HIGH => 'red',
            self::PRIORITY_MEDIUM => 'yellow',
            self::PRIORITY_LOW => 'blue',
            default => 'gray'
        };
    }

    /**
     * Get formatted time ago
     */
    public function getTimeAgoAttribute(): string
    {
        return $this->created_at->diffForHumans();
    }

    /**
     * Check if notification is high priority
     */
    public function isHighPriority(): bool
    {
        return $this->priority === self::PRIORITY_HIGH;
    }

    /**
     * Scope for unread notifications
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope for read notifications
     */
    public function scopeRead($query)
    {
        return $query->where('is_read', true);
    }

    /**
     * Scope for high priority notifications
     */
    public function scopeHighPriority($query)
    {
        return $query->where('priority', self::PRIORITY_HIGH);
    }

    /**
     * Scope for notifications by type
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for recent notifications
     */
    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    /**
     * Create a new notification and optionally send email
     */
    public static function createAndNotify(array $data, bool $sendEmail = true): self
    {
        $notification = self::create($data);
        
        if ($sendEmail && !$notification->email_sent) {
            // Queue email job here if needed
            // SendNotificationEmail::dispatch($notification);
        }
        
        return $notification;
    }

    /**
     * Mark multiple notifications as read
     */
    public static function markMultipleAsRead(array $ids, int $userId): int
    {
        return self::where('user_id', $userId)
            ->whereIn('id', $ids)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /**
     * Mark all user notifications as read
     */
    public static function markAllAsReadForUser(int $userId): int
    {
        return self::where('user_id', $userId)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /**
     * Delete old notifications
     */
    public static function deleteOld(int $days = 90): int
    {
        return self::where('created_at', '<', now()->subDays($days))->delete();
    }
}
