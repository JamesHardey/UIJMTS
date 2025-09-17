<?php

namespace App\Http\Controllers;

use App\Models\Manuscript;
use App\Models\Journal;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

/**
 * Manuscript controller handling manuscript submission, management, and file operations
 */
class ManuscriptController extends Controller
{
    /**
     * Display a listing of manuscripts based on user role
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Manuscript::with(['submitter', 'journal', 'currentEditor']);

        // Filter by user role
        switch ($user->role) {
            case 'author':
                $query->where('submitter_id', $user->id);
                break;
            case 'editor':
                $query->where(function($q) use ($user) {
                    $q->where('current_editor_id', $user->id)
                      ->orWhereHas('journal', function($jq) use ($user) {
                          $jq->whereJsonContains('editors', $user->id);
                      });
                });
                break;
            case 'reviewer':
                $query->whereHas('invitations', function($q) use ($user) {
                    $q->where('reviewer_id', $user->id)
                      ->where('status', 'accepted');
                });
                break;
            case 'admin':
                // Admin can see all manuscripts
                break;
        }

        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('journal_id')) {
            $query->where('journal_id', $request->journal_id);
        }

        if ($request->has('search')) {
            $searchTerm = $request->search;
            $query->where(function($q) use ($searchTerm) {
                $q->where('title', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('abstract', 'LIKE', "%{$searchTerm}%")
                  ->orWhereJsonContains('keywords', $searchTerm);
            });
        }

        $manuscripts = $query->latest('created_at')
                           ->paginate($request->get('per_page', 15));

        return response()->json([
            'manuscripts' => $manuscripts->items(),
            'pagination' => [
                'current_page' => $manuscripts->currentPage(),
                'last_page' => $manuscripts->lastPage(),
                'per_page' => $manuscripts->perPage(),
                'total' => $manuscripts->total(),
            ]
        ]);
    }

    /**
     * Store a newly submitted manuscript
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:500',
            'abstract' => 'required|string|max:5000',
            'keywords' => 'required|array|min:3|max:10',
            'keywords.*' => 'string|max:50',
            'authors' => 'required|array|min:1',
            'authors.*.name' => 'required|string|max:255',
            'authors.*.email' => 'required|email|max:255',
            'authors.*.affiliation' => 'required|string|max:255',
            'authors.*.is_corresponding' => 'boolean',
            'journal_id' => 'required|exists:journals,id',
            'manuscript_file' => 'required|file|mimes:pdf,doc,docx|max:10240', // 10MB
            'submission_notes' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = $request->user();

            // Handle file upload
            $file = $request->file('manuscript_file');
            $fileName = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
            $filePath = $file->storeAs('manuscripts', $fileName, 'public');

            // Ensure at least one corresponding author
            $authors = $request->authors;
            $hasCorresponding = collect($authors)->contains('is_corresponding', true);
            if (!$hasCorresponding && count($authors) > 0) {
                $authors[0]['is_corresponding'] = true;
            }

            // Create manuscript
            $manuscript = Manuscript::create([
                'title' => $request->title,
                'abstract' => $request->abstract,
                'keywords' => $request->keywords,
                'authors' => $authors,
                'submitter_id' => $user->id,
                'journal_id' => $request->journal_id,
                'file_path' => $filePath,
                'file_original_name' => $file->getClientOriginalName(),
                'status' => 'submitted',
                'submission_date' => now(),
                'submission_notes' => $request->submission_notes,
            ]);

            // Create notification for journal editors
            $journal = Journal::find($request->journal_id);
            $editorIds = json_decode($journal->editors ?? '[]', true);
            
            foreach ($editorIds as $editorId) {
                Notification::create([
                    'user_id' => $editorId,
                    'type' => 'manuscript_submitted',
                    'title' => 'New Manuscript Submitted',
                    'message' => "A new manuscript '{$manuscript->title}' has been submitted to {$journal->name}",
                    'payload' => [
                        'manuscript_id' => $manuscript->id,
                        'submitter_name' => $user->name,
                    ],
                    'action_url' => "/manuscripts/{$manuscript->id}",
                    'priority' => 'medium',
                ]);
            }

            return response()->json([
                'message' => 'Manuscript submitted successfully',
                'manuscript' => $manuscript->load(['submitter', 'journal'])
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Manuscript submission failed',
                'error' => 'An error occurred during submission'
            ], 500);
        }
    }

    /**
     * Display the specified manuscript
     */
    public function show(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        // Check access permissions
        if (!$this->canAccessManuscript($user, $manuscript)) {
            return response()->json([
                'message' => 'Unauthorized access to this manuscript'
            ], 403);
        }

        $manuscript->load([
            'submitter',
            'journal',
            'currentEditor',
            'invitations.reviewer',
            'reviews.reviewer',
            'decisions.editor',
            'publication'
        ]);

        return response()->json([
            'manuscript' => $manuscript
        ]);
    }

    /**
     * Update the specified manuscript (author revision)
     */
    public function update(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        // Only author can update their manuscript in revision status
        if ($manuscript->submitter_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to update this manuscript'
            ], 403);
        }

        if (!in_array($manuscript->status, ['submitted', 'revision_required'])) {
            return response()->json([
                'message' => 'Manuscript cannot be updated at this stage'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:500',
            'abstract' => 'sometimes|required|string|max:5000',
            'keywords' => 'sometimes|required|array|min:3|max:10',
            'authors' => 'sometimes|required|array|min:1',
            'manuscript_file' => 'sometimes|file|mimes:pdf,doc,docx|max:10240',
            'revision_notes' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Handle file upload if provided
            if ($request->hasFile('manuscript_file')) {
                // Delete old file
                if ($manuscript->file_path) {
                    Storage::disk('public')->delete($manuscript->file_path);
                }

                $file = $request->file('manuscript_file');
                $fileName = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
                $filePath = $file->storeAs('manuscripts', $fileName, 'public');
                
                $manuscript->file_path = $filePath;
                $manuscript->file_original_name = $file->getClientOriginalName();
            }

            // Update manuscript fields
            $manuscript->fill($request->only([
                'title', 'abstract', 'keywords', 'authors'
            ]));

            // Reset status to submitted if it was revision required
            if ($manuscript->status === 'revision_required') {
                $manuscript->status = 'submitted';
            }

            $manuscript->save();

            // Create notification for editor
            if ($manuscript->current_editor_id) {
                Notification::create([
                    'user_id' => $manuscript->current_editor_id,
                    'type' => 'manuscript_revised',
                    'title' => 'Manuscript Revised',
                    'message' => "The manuscript '{$manuscript->title}' has been revised and resubmitted",
                    'payload' => [
                        'manuscript_id' => $manuscript->id,
                        'revision_notes' => $request->revision_notes,
                    ],
                    'action_url' => "/manuscripts/{$manuscript->id}",
                    'priority' => 'high',
                ]);
            }

            return response()->json([
                'message' => 'Manuscript updated successfully',
                'manuscript' => $manuscript->load(['submitter', 'journal'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Manuscript update failed',
                'error' => 'An error occurred during update'
            ], 500);
        }
    }

    /**
     * Remove the specified manuscript
     */
    public function destroy(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        // Only author or admin can delete
        if (!($manuscript->submitter_id === $user->id || $user->isAdmin())) {
            return response()->json([
                'message' => 'Unauthorized to delete this manuscript'
            ], 403);
        }

        // Can only delete if not published
        if ($manuscript->status === 'published') {
            return response()->json([
                'message' => 'Cannot delete published manuscript'
            ], 400);
        }

        try {
            // Delete associated file
            if ($manuscript->file_path) {
                Storage::disk('public')->delete($manuscript->file_path);
            }

            $manuscript->delete();

            return response()->json([
                'message' => 'Manuscript deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Manuscript deletion failed',
                'error' => 'An error occurred during deletion'
            ], 500);
        }
    }

    /**
     * Download manuscript file
     */
    public function download(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        if (!$this->canAccessManuscript($user, $manuscript)) {
            return response()->json([
                'message' => 'Unauthorized access to this manuscript'
            ], 403);
        }

        if (!$manuscript->file_path || !Storage::disk('public')->exists($manuscript->file_path)) {
            return response()->json([
                'message' => 'File not found'
            ], 404);
        }

        return response()->json([
            'download_url' => Storage::disk('public')->url($manuscript->file_path),
            'filename' => $manuscript->file_original_name,
        ]);
    }

    /**
     * Assign editor to manuscript
     */
    public function assignEditor(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        if (!$user->isEditor() && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized action'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'editor_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $editor = User::find($request->editor_id);
        if (!$editor->isEditor()) {
            return response()->json([
                'message' => 'Selected user is not an editor'
            ], 400);
        }

        $manuscript->current_editor_id = $editor->id;
        $manuscript->save();

        // Create notification for new editor
        Notification::create([
            'user_id' => $editor->id,
            'type' => 'manuscript_assigned',
            'title' => 'Manuscript Assigned',
            'message' => "You have been assigned to handle the manuscript '{$manuscript->title}'",
            'payload' => [
                'manuscript_id' => $manuscript->id,
            ],
            'action_url' => "/manuscripts/{$manuscript->id}",
            'priority' => 'high',
        ]);

        return response()->json([
            'message' => 'Editor assigned successfully',
            'manuscript' => $manuscript->load(['currentEditor'])
        ]);
    }

    /**
     * Assign reviewers to manuscript
     */
    public function assignReviewers(Request $request, Manuscript $manuscript): JsonResponse
    {
        $user = $request->user();

        if (!$user->isEditor()) {
            return response()->json([
                'message' => 'Only editors can assign reviewers'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'reviewer_ids' => 'required|array|min:1|max:5',
            'reviewer_ids.*' => 'exists:users,id',
            'invitation_message' => 'nullable|string|max:1000',
            'due_date' => 'required|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $reviewerIds = $request->reviewer_ids;
            $invitationsSent = 0;

            foreach ($reviewerIds as $reviewerId) {
                $reviewer = User::find($reviewerId);
                
                if (!$reviewer->isReviewer()) {
                    continue;
                }

                // Check if invitation already exists
                $existingInvitation = $manuscript->invitations()
                    ->where('reviewer_id', $reviewerId)
                    ->first();

                if ($existingInvitation) {
                    continue;
                }

                // Create invitation
                $invitation = $manuscript->invitations()->create([
                    'reviewer_id' => $reviewerId,
                    'invited_by' => $user->id,
                    'status' => 'pending',
                    'invitation_message' => $request->invitation_message ?? "You are invited to review the manuscript '{$manuscript->title}'.",
                    'invited_at' => now(),
                    'due_date' => $request->due_date,
                ]);

                // Create notification
                Notification::create([
                    'user_id' => $reviewerId,
                    'type' => 'review_invitation',
                    'title' => 'Review Invitation',
                    'message' => "You have been invited to review '{$manuscript->title}'",
                    'payload' => [
                        'invitation_id' => $invitation->id,
                        'manuscript_id' => $manuscript->id,
                    ],
                    'action_url' => "/invitations/{$invitation->id}",
                    'priority' => 'high',
                ]);

                $invitationsSent++;
            }

            return response()->json([
                'message' => "Review invitations sent successfully ({$invitationsSent} invitations)",
                'invitations_sent' => $invitationsSent
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to assign reviewers',
                'error' => 'An error occurred while sending invitations'
            ], 500);
        }
    }

    /**
     * Get editor queue (manuscripts assigned to editor)
     */
    public function editorQueue(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isEditor()) {
            return response()->json([
                'message' => 'Unauthorized access'
            ], 403);
        }

        $manuscripts = Manuscript::with(['submitter', 'journal', 'invitations', 'reviews'])
            ->where('current_editor_id', $user->id)
            ->orWhereHas('journal', function($q) use ($user) {
                $q->whereJsonContains('editors', $user->id);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json([
            'manuscripts' => $manuscripts->items(),
            'pagination' => [
                'current_page' => $manuscripts->currentPage(),
                'last_page' => $manuscripts->lastPage(),
                'per_page' => $manuscripts->perPage(),
                'total' => $manuscripts->total(),
            ]
        ]);
    }

    /**
     * Get author manuscripts
     */
    public function authorManuscripts(Request $request): JsonResponse
    {
        $user = $request->user();

        $manuscripts = Manuscript::with(['journal', 'currentEditor', 'reviews', 'decisions', 'publication'])
            ->where('submitter_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json([
            'manuscripts' => $manuscripts->items(),
            'pagination' => [
                'current_page' => $manuscripts->currentPage(),
                'last_page' => $manuscripts->lastPage(),
                'per_page' => $manuscripts->perPage(),
                'total' => $manuscripts->total(),
            ]
        ]);
    }

    /**
     * Search manuscripts
     */
    public function search(Request $request): JsonResponse
    {
        $query = $request->get('q', '');
        
        if (empty($query)) {
            return response()->json([
                'manuscripts' => [],
                'total' => 0
            ]);
        }

        $user = $request->user();
        $manuscriptsQuery = Manuscript::with(['submitter', 'journal']);

        // Apply role-based filtering
        switch ($user->role) {
            case 'author':
                $manuscriptsQuery->where('submitter_id', $user->id);
                break;
            case 'editor':
                $manuscriptsQuery->where('current_editor_id', $user->id);
                break;
            case 'reviewer':
                $manuscriptsQuery->whereHas('invitations', function($q) use ($user) {
                    $q->where('reviewer_id', $user->id);
                });
                break;
        }

        // Apply search filters
        $manuscriptsQuery->where(function($q) use ($query) {
            $q->where('title', 'LIKE', "%{$query}%")
              ->orWhere('abstract', 'LIKE', "%{$query}%")
              ->orWhereJsonContains('keywords', $query);
        });

        $manuscripts = $manuscriptsQuery->limit(20)->get();

        return response()->json([
            'manuscripts' => $manuscripts,
            'total' => $manuscripts->count()
        ]);
    }

    /**
     * Check if user can access manuscript
     */
    private function canAccessManuscript(User $user, Manuscript $manuscript): bool
    {
        switch ($user->role) {
            case 'admin':
                return true;
            case 'author':
                return $manuscript->submitter_id === $user->id;
            case 'editor':
                return $manuscript->current_editor_id === $user->id ||
                       $manuscript->journal->hasEditor($user);
            case 'reviewer':
                return $manuscript->invitations()
                    ->where('reviewer_id', $user->id)
                    ->where('status', 'accepted')
                    ->exists();
            default:
                return false;
        }
    }
}
