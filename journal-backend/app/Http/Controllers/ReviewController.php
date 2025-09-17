<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Manuscript;
use App\Models\Invitation;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

/**
 * Review controller handling manuscript review operations
 */
class ReviewController extends Controller
{
    /**
     * Display a listing of reviews based on user role
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Review::with(['manuscript', 'reviewer', 'invitation']);

        // Filter by user role
        switch ($user->role) {
            case 'reviewer':
                $query->where('reviewer_id', $user->id);
                break;
            case 'editor':
                $query->whereHas('manuscript', function($q) use ($user) {
                    $q->where('current_editor_id', $user->id)
                      ->orWhereHas('journal', function($jq) use ($user) {
                          $jq->whereJsonContains('editors', $user->id);
                      });
                });
                break;
            case 'admin':
                // Admin can see all reviews
                break;
            default:
                return response()->json([
                    'message' => 'Unauthorized access'
                ], 403);
        }

        // Apply filters
        if ($request->has('manuscript_id')) {
            $query->where('manuscript_id', $request->manuscript_id);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('recommendation')) {
            $query->where('recommendation', $request->recommendation);
        }

        $reviews = $query->latest('created_at')
                        ->paginate($request->get('per_page', 15));

        return response()->json([
            'reviews' => $reviews->items(),
            'pagination' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'per_page' => $reviews->perPage(),
                'total' => $reviews->total(),
            ]
        ]);
    }

    /**
     * Store a new review (create draft)
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'manuscript_id' => 'required|exists:manuscripts,id',
            'invitation_id' => 'required|exists:invitations,id',
            'recommendation' => 'sometimes|in:accept,minor_revision,major_revision,reject',
            'comments_to_author' => 'sometimes|required|string|max:5000',
            'comments_to_editor' => 'nullable|string|max:5000',
            'originality_score' => 'nullable|integer|min:1|max:5',
            'methodology_score' => 'nullable|integer|min:1|max:5',
            'clarity_score' => 'nullable|integer|min:1|max:5',
            'significance_score' => 'nullable|integer|min:1|max:5',
            'overall_score' => 'nullable|integer|min:1|max:5',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = $request->user();
            
            // Verify the invitation belongs to the user and is accepted
            $invitation = Invitation::find($request->invitation_id);
            if (!$invitation || $invitation->reviewer_id !== $user->id || $invitation->status !== 'accepted') {
                return response()->json([
                    'message' => 'Invalid or unauthorized invitation'
                ], 403);
            }

            // Check if review already exists
            $existingReview = Review::where('manuscript_id', $request->manuscript_id)
                                  ->where('reviewer_id', $user->id)
                                  ->first();

            if ($existingReview) {
                return response()->json([
                    'message' => 'Review already exists for this manuscript'
                ], 400);
            }

            // Create review
            $review = Review::create([
                'manuscript_id' => $request->manuscript_id,
                'reviewer_id' => $user->id,
                'invitation_id' => $request->invitation_id,
                'recommendation' => $request->recommendation,
                'comments_to_author' => $request->comments_to_author,
                'comments_to_editor' => $request->comments_to_editor,
                'originality_score' => $request->originality_score,
                'methodology_score' => $request->methodology_score,
                'clarity_score' => $request->clarity_score,
                'significance_score' => $request->significance_score,
                'overall_score' => $request->overall_score,
                'status' => 'draft',
            ]);

            return response()->json([
                'message' => 'Review created successfully',
                'review' => $review->load(['manuscript', 'reviewer'])
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Review creation failed',
                'error' => 'An error occurred while creating the review'
            ], 500);
        }
    }

    /**
     * Display the specified review
     */
    public function show(Request $request, Review $review): JsonResponse
    {
        $user = $request->user();

        // Check access permissions
        if (!$this->canAccessReview($user, $review)) {
            return response()->json([
                'message' => 'Unauthorized access to this review'
            ], 403);
        }

        $review->load(['manuscript', 'reviewer', 'invitation']);

        return response()->json([
            'review' => $review
        ]);
    }

    /**
     * Update the specified review
     */
    public function update(Request $request, Review $review): JsonResponse
    {
        $user = $request->user();

        // Only the reviewer can update their review, and only if it's a draft
        if ($review->reviewer_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to update this review'
            ], 403);
        }

        if ($review->status === 'submitted') {
            return response()->json([
                'message' => 'Cannot update a submitted review'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'recommendation' => 'sometimes|required|in:accept,minor_revision,major_revision,reject',
            'comments_to_author' => 'sometimes|required|string|max:5000',
            'comments_to_editor' => 'nullable|string|max:5000',
            'originality_score' => 'nullable|integer|min:1|max:5',
            'methodology_score' => 'nullable|integer|min:1|max:5',
            'clarity_score' => 'nullable|integer|min:1|max:5',
            'significance_score' => 'nullable|integer|min:1|max:5',
            'overall_score' => 'nullable|integer|min:1|max:5',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $review->update($request->only([
                'recommendation',
                'comments_to_author',
                'comments_to_editor',
                'originality_score',
                'methodology_score',
                'clarity_score',
                'significance_score',
                'overall_score'
            ]));

            return response()->json([
                'message' => 'Review updated successfully',
                'review' => $review->load(['manuscript', 'reviewer'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Review update failed',
                'error' => 'An error occurred while updating the review'
            ], 500);
        }
    }

    /**
     * Submit the review (change status from draft to submitted)
     */
    public function submit(Request $request, Review $review): JsonResponse
    {
        $user = $request->user();

        // Only the reviewer can submit their review
        if ($review->reviewer_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to submit this review'
            ], 403);
        }

        if ($review->status === 'submitted') {
            return response()->json([
                'message' => 'Review has already been submitted'
            ], 400);
        }

        // Validate required fields for submission
        if (!$review->recommendation || !$review->comments_to_author) {
            return response()->json([
                'message' => 'Review must have recommendation and comments to author before submission'
            ], 400);
        }

        try {
            $review->submit();

            return response()->json([
                'message' => 'Review submitted successfully',
                'review' => $review->load(['manuscript', 'reviewer'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Review submission failed',
                'error' => 'An error occurred while submitting the review'
            ], 500);
        }
    }

    /**
     * Delete the specified review (only drafts)
     */
    public function destroy(Request $request, Review $review): JsonResponse
    {
        $user = $request->user();

        // Only reviewer can delete their draft review
        if ($review->reviewer_id !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to delete this review'
            ], 403);
        }

        if ($review->status === 'submitted') {
            return response()->json([
                'message' => 'Cannot delete a submitted review'
            ], 400);
        }

        try {
            // Delete any attachments
            if ($review->attachments) {
                foreach ($review->attachments as $attachment) {
                    if (isset($attachment['path'])) {
                        Storage::disk('public')->delete($attachment['path']);
                    }
                }
            }

            $review->delete();

            return response()->json([
                'message' => 'Review deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Review deletion failed',
                'error' => 'An error occurred while deleting the review'
            ], 500);
        }
    }

    /**
     * Upload attachment for review
     */
    public function uploadAttachment(Request $request, Review $review): JsonResponse
    {
        $user = $request->user();

        // Only the reviewer can upload attachments
        if ($review->reviewer_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to upload attachments for this review'
            ], 403);
        }

        if ($review->status === 'submitted') {
            return response()->json([
                'message' => 'Cannot modify attachments of a submitted review'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'attachment' => 'required|file|mimes:pdf,doc,docx,txt|max:5120', // 5MB max
            'description' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $file = $request->file('attachment');
            $fileName = time() . '_' . $file->getClientOriginalName();
            $filePath = $file->storeAs('review-attachments', $fileName, 'public');

            $attachments = $review->attachments ?? [];
            $attachments[] = [
                'original_name' => $file->getClientOriginalName(),
                'path' => $filePath,
                'description' => $request->description,
                'uploaded_at' => now()->toISOString(),
            ];

            $review->update(['attachments' => $attachments]);

            return response()->json([
                'message' => 'Attachment uploaded successfully',
                'attachment' => [
                    'original_name' => $file->getClientOriginalName(),
                    'description' => $request->description,
                    'url' => Storage::disk('public')->url($filePath),
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Attachment upload failed',
                'error' => 'An error occurred while uploading the attachment'
            ], 500);
        }
    }

    /**
     * Delete attachment from review
     */
    public function deleteAttachment(Request $request, Review $review, string $filename): JsonResponse
    {
        $user = $request->user();

        // Only the reviewer can delete attachments
        if ($review->reviewer_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to delete attachments from this review'
            ], 403);
        }

        if ($review->status === 'submitted') {
            return response()->json([
                'message' => 'Cannot modify attachments of a submitted review'
            ], 400);
        }

        try {
            $attachments = $review->attachments ?? [];
            $updatedAttachments = [];
            $fileDeleted = false;

            foreach ($attachments as $attachment) {
                if (isset($attachment['original_name']) && $attachment['original_name'] === $filename) {
                    // Delete the file from storage
                    if (isset($attachment['path'])) {
                        Storage::disk('public')->delete($attachment['path']);
                    }
                    $fileDeleted = true;
                } else {
                    $updatedAttachments[] = $attachment;
                }
            }

            if (!$fileDeleted) {
                return response()->json([
                    'message' => 'Attachment not found'
                ], 404);
            }

            $review->update(['attachments' => $updatedAttachments]);

            return response()->json([
                'message' => 'Attachment deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Attachment deletion failed',
                'error' => 'An error occurred while deleting the attachment'
            ], 500);
        }
    }

    /**
     * Get reviewer assignments (reviews assigned to reviewer)
     */
    public function reviewerAssignments(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isReviewer()) {
            return response()->json([
                'message' => 'Unauthorized access'
            ], 403);
        }

        $reviews = Review::with(['manuscript.journal', 'invitation'])
            ->where('reviewer_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        // Also get pending invitations
        $pendingInvitations = Invitation::with(['manuscript.journal'])
            ->where('reviewer_id', $user->id)
            ->where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'reviews' => $reviews->items(),
            'pending_invitations' => $pendingInvitations,
            'pagination' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'per_page' => $reviews->perPage(),
                'total' => $reviews->total(),
            ]
        ]);
    }

    /**
     * Get review statistics for dashboard
     */
    public function getReviewStats(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isReviewer()) {
            return response()->json([
                'message' => 'Unauthorized access'
            ], 403);
        }

        $stats = [
            'total_reviews' => Review::where('reviewer_id', $user->id)->count(),
            'completed_reviews' => Review::where('reviewer_id', $user->id)
                                        ->where('status', 'submitted')->count(),
            'draft_reviews' => Review::where('reviewer_id', $user->id)
                                   ->where('status', 'draft')->count(),
            'pending_invitations' => Invitation::where('reviewer_id', $user->id)
                                              ->where('status', 'pending')->count(),
            'overdue_reviews' => Review::where('reviewer_id', $user->id)
                                     ->where('status', 'draft')
                                     ->whereHas('invitation', function($q) {
                                         $q->where('due_date', '<', now());
                                     })->count(),
        ];

        return response()->json(['stats' => $stats]);
    }

    /**
     * Check if user can access review
     */
    private function canAccessReview($user, Review $review): bool
    {
        switch ($user->role) {
            case 'admin':
                return true;
            case 'reviewer':
                return $review->reviewer_id === $user->id;
            case 'editor':
                $manuscript = $review->manuscript;
                return $manuscript->current_editor_id === $user->id ||
                       $manuscript->journal->hasEditor($user);
            default:
                return false;
        }
    }
}
