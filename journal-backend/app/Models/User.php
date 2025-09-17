<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * User model representing all system users (authors, reviewers, editors, admins)
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'affiliation',
        'orcid',
        'phone',
        'bio',
        'profile_image',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
    ];

    // Role constants for easy reference
    public const ROLE_AUTHOR = 'author';
    public const ROLE_REVIEWER = 'reviewer';
    public const ROLE_EDITOR = 'editor';
    public const ROLE_ADMIN = 'admin';

    /**
     * Check if user has a specific role
     */
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    /**
     * Check if user is an author
     */
    public function isAuthor(): bool
    {
        return $this->hasRole(self::ROLE_AUTHOR);
    }

    /**
     * Check if user is a reviewer
     */
    public function isReviewer(): bool
    {
        return $this->hasRole(self::ROLE_REVIEWER);
    }

    /**
     * Check if user is an editor
     */
    public function isEditor(): bool
    {
        return $this->hasRole(self::ROLE_EDITOR);
    }

    /**
     * Check if user is an admin
     */
    public function isAdmin(): bool
    {
        return $this->hasRole(self::ROLE_ADMIN);
    }

    /**
     * Manuscripts submitted by this user
     */
    public function submittedManuscripts()
    {
        return $this->hasMany(Manuscript::class, 'submitter_id');
    }

    /**
     * Manuscripts currently assigned to this editor
     */
    public function assignedManuscripts()
    {
        return $this->hasMany(Manuscript::class, 'current_editor_id');
    }

    /**
     * Review invitations sent to this user
     */
    public function invitations()
    {
        return $this->hasMany(Invitation::class, 'reviewer_id');
    }

    /**
     * Reviews submitted by this user
     */
    public function reviews()
    {
        return $this->hasMany(Review::class, 'reviewer_id');
    }

    /**
     * Editorial decisions made by this user
     */
    public function decisions()
    {
        return $this->hasMany(Decision::class, 'editor_id');
    }

    /**
     * Notifications for this user
     */
    public function notifications()
    {
        return $this->hasMany(Notification::class)->orderBy('created_at', 'desc');
    }

    /**
     * Unread notifications count
     */
    public function unreadNotificationsCount()
    {
        return $this->notifications()->where('is_read', false)->count();
    }

    /**
     * Get user's full name with affiliation
     */
    public function getFullNameWithAffiliationAttribute(): string
    {
        return $this->name . ($this->affiliation ? " ({$this->affiliation})" : '');
    }
}
