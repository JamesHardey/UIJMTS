<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Journal model representing academic journals
 */
class Journal extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'name',
        'shortname',
        'description',
        'issn',
        'e_issn',
        'publisher',
        'editors',
        'is_active',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'editors' => 'array',
        'is_active' => 'boolean',
    ];

    /**
     * Get all manuscripts submitted to this journal
     */
    public function manuscripts()
    {
        return $this->hasMany(Manuscript::class);
    }

    /**
     * Get all publications in this journal
     */
    public function publications()
    {
        return $this->hasMany(Publication::class);
    }

    /**
     * Get the editors of this journal
     */
    public function getEditorsAttribute($value)
    {
        $editorIds = json_decode($value, true) ?? [];
        return User::whereIn('id', $editorIds)->get();
    }

    /**
     * Check if a user is an editor of this journal
     */
    public function hasEditor(User $user): bool
    {
        $editorIds = json_decode($this->attributes['editors'] ?? '[]', true);
        return in_array($user->id, $editorIds);
    }

    /**
     * Add an editor to this journal
     */
    public function addEditor(User $user): void
    {
        $editorIds = json_decode($this->attributes['editors'] ?? '[]', true);
        if (!in_array($user->id, $editorIds)) {
            $editorIds[] = $user->id;
            $this->update(['editors' => json_encode($editorIds)]);
        }
    }

    /**
     * Remove an editor from this journal
     */
    public function removeEditor(User $user): void
    {
        $editorIds = json_decode($this->attributes['editors'] ?? '[]', true);
        $editorIds = array_filter($editorIds, fn($id) => $id !== $user->id);
        $this->update(['editors' => json_encode(array_values($editorIds))]);
    }

    /**
     * Get published manuscripts count
     */
    public function getPublishedCountAttribute(): int
    {
        return $this->publications()->count();
    }

    /**
     * Get pending submissions count
     */
    public function getPendingSubmissionsCountAttribute(): int
    {
        return $this->manuscripts()
            ->whereIn('status', ['submitted', 'under_review', 'reviewed'])
            ->count();
    }
}
