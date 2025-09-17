<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\Manuscript;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

/**
 * Invitation controller handling reviewer invitations
 */
class InvitationController extends Controller
{
    /**
     * Display a listing of invitations based on user role
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Invitation::with(['manuscript.journal', 'reviewer', 'invitedBy']);

        // Filter by user role
        switch ($user->role) {
            case 'reviewer':
                $query->where('reviewer_id', $user->id);
                break;
            case 'editor':
                $query->where('invited_by', $user->id)
                      ->orWhereHas('manuscript', function($q) use ($user) {
                          $q->where('current_editor_id', $user->id);
                      });
                break;
            case 'admin':
                // Admin can see all invitations
                break;
            default:
                return response()->json([
                    'message' => 'Unauthorized access'
                ], 403);
        }

        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('manuscript_id')) {
            $query->where('manuscript_id', $request->manuscript_id);
        }

        $invitations = $query->latest('created_at')
                           ->paginate($request->get('per_page', 15));

        return response()->json([
            'invitations' => $invitations->items(),
            'pagination' => [
                'current_page' => $invitations->currentPage(),
                'last_page' => $invitations->lastPage(),
                'per_page' => $invitations->perPage(),
                'total' => $invitations->total(),
            ]
        ]);
    }

    /**
     * Store a newly created invitation
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isEditor()) {
            return response()->json([
                'message' => 'Only editors can create invitations'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'manuscript_id' => 'required|exists:manuscripts,id',
            'reviewer_id' => 'required|exists:users,id',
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
            $manuscript = Manuscript::find($request->manuscript_id);
            $reviewer = User::find($request->reviewer_id);

            // Verify reviewer role
            if (!$reviewer->isReviewer()) {
                return response()->json([
                    'message' => 'Selected user is not a reviewer'
                ], 400);
            }

            // Check if invitation already exists
            $existingInvitation = Invitation::where('manuscript_id', $request->manuscript_id)
                                          ->where('reviewer_id', $request->reviewer_id)
                                          ->first();

            if ($existingInvitation) {
                return response()->json([
                    'message' => 'Invitation already exists for this reviewer and manuscript'
                ], 400);
            }

            // Create invitation
            $invitation = Invitation::create([
                'manuscript_id' => $request->manuscript_id,
                'reviewer_id' => $request->reviewer_id,
                'invited_by' => $user->id,
                'status' => 'pending',
                'invitation_message' => $request->invitation_message ?? "You are invited to review '{$manuscript->title}'",
                'invited_at' => now(),
                'due_date' => $request->due_date,
            ]);

            // Create notification for reviewer
            Notification::create([
                'user_id' => $request->reviewer_id,
                'type' => 'review_invitation',
                'title' => 'Review Invitation',
                'message' => "You have been invited to review '{$manuscript->title}'",
                'payload' => [
                    'invitation_id' => $invitation->id,
                    'manuscript_id' => $manuscript->id,
                    'editor_name' => $user->name,
                ],
                'action_url' => "/invitations/{$invitation->id}",
                'priority' => 'high',
            ]);

            return response()->json([
                'message' => 'Invitation sent successfully',
                'invitation' => $invitation->load(['manuscript.journal', 'reviewer'])
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Invitation creation failed',
                'error' => 'An error occurred while creating the invitation'
            ], 500);
        }
    }

    /**
     * Display the specified invitation
     */
    public function show(Request $request, Invitation $invitation): JsonResponse
    {
        $user = $request->user();

        // Check access permissions
        if (!$this->canAccessInvitation($user, $invitation)) {
            return response()->json([
                'message' => 'Unauthorized access to this invitation'
            ], 403);
        }

        $invitation->load([
            'manuscript.journal',
            'manuscript.submitter',
            'reviewer',
            'invitedBy',
            'review'
        ]);

        return response()->json([
            'invitation' => $invitation
        ]);
    }

    /**
     * Update the specified invitation
     */
    public function update(Request $request, Invitation $invitation): JsonResponse
    {
        $user = $request->user();

        // Only the editor who sent the invitation can update it
        if ($invitation->invited_by !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to update this invitation'
            ], 403);
        }

        // Can only update pending invitations
        if ($invitation->status !== 'pending') {
            return response()->json([
                'message' => 'Cannot update invitation that has been responded to'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'invitation_message' => 'sometimes|string|max:1000',
            'due_date' => 'sometimes|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $invitation->update($request->only([
                'invitation_message',
                'due_date'
            ]));

            // Create notification for reviewer about the update
            if ($request->has('invitation_message') || $request->has('due_date')) {
                Notification::create([
                    'user_id' => $invitation->reviewer_id,
                    'type' => 'invitation_updated',
                    'title' => 'Review Invitation Updated',
                    'message' => "The review invitation for '{$invitation->manuscript->title}' has been updated",
                    'payload' => [
                        'invitation_id' => $invitation->id,
                        'manuscript_id' => $invitation->manuscript_id,
                    ],
                    'action_url' => "/invitations/{$invitation->id}",
                    'priority' => 'medium',
                ]);
            }

            return response()->json([
                'message' => 'Invitation updated successfully',
                'invitation' => $invitation->load(['manuscript.journal', 'reviewer'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Invitation update failed',
                'error' => 'An error occurred while updating the invitation'
            ], 500);
        }
    }

    /**
     * Remove the specified invitation
     */
    public function destroy(Request $request, Invitation $invitation): JsonResponse
    {
        $user = $request->user();

        // Only the editor who sent the invitation or admin can delete it
        if ($invitation->invited_by !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to delete this invitation'
            ], 403);
        }

        // Can only delete pending invitations
        if ($invitation->status !== 'pending') {
            return response()->json([
                'message' => 'Cannot delete invitation that has been responded to'
            ], 400);
        }

        try {
            $invitation->delete();

            return response()->json([
                'message' => 'Invitation deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Invitation deletion failed',
                'error' => 'An error occurred while deleting the invitation'
            ], 500);
        }
    }

    /**
     * Respond to invitation (accept/decline)
     */
    public function respond(Request $request, Invitation $invitation): JsonResponse
    {
        $user = $request->user();

        // Only the invited reviewer can respond
        if ($invitation->reviewer_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized to respond to this invitation'
            ], 403);
        }

        // Can only respond to pending invitations
        if ($invitation->status !== 'pending') {
            return response()->json([
                'message' => 'Invitation has already been responded to'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'response' => 'required|in:accept,decline',
            'response_message' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $response = $request->response;
            $responseMessage = $request->response_message;

            if ($response === 'accept') {
                $invitation->accept($responseMessage);
                $message = 'Review invitation accepted successfully';
            } else {
                $invitation->decline($responseMessage);
                $message = 'Review invitation declined successfully';
            }

            return response()->json([
                'message' => $message,
                'invitation' => $invitation->load(['manuscript.journal', 'reviewer'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Response submission failed',
                'error' => 'An error occurred while responding to the invitation'
            ], 500);
        }
    }

    /**
     * Get reviewer's invitations
     */
    public function reviewerInvitations(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isReviewer()) {
            return response()->json([
                'message' => 'Unauthorized access'
            ], 403);
        }

        $invitations = Invitation::with(['manuscript.journal', 'invitedBy'])
            ->where('reviewer_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        // Group by status for better organization
        $grouped = [
            'pending' => [],
            'accepted' => [],
            'declined' => []
        ];

        foreach ($invitations->items() as $invitation) {
            $grouped[$invitation->status][] = $invitation;
        }

        return response()->json([
            'invitations' => $grouped,
            'total' => $invitations->total(),
            'pagination' => [
                'current_page' => $invitations->currentPage(),
                'last_page' => $invitations->lastPage(),
                'per_page' => $invitations->perPage(),
                'total' => $invitations->total(),
            ]
        ]);
    }

    /**
     * Get invitation statistics
     */
    public function getInvitationStats(Request $request): JsonResponse
    {
        $user = $request->user();

        $stats = [];

        if ($user->isReviewer()) {
            $stats = [
                'total_invitations' => Invitation::where('reviewer_id', $user->id)->count(),
                'pending_invitations' => Invitation::where('reviewer_id', $user->id)
                                                 ->where('status', 'pending')->count(),
                'accepted_invitations' => Invitation::where('reviewer_id', $user->id)
                                                  ->where('status', 'accepted')->count(),
                'declined_invitations' => Invitation::where('reviewer_id', $user->id)
                                                  ->where('status', 'declined')->count(),
                'overdue_invitations' => Invitation::where('reviewer_id', $user->id)
                                                 ->where('status', 'pending')
                                                 ->where('due_date', '<', now())->count(),
            ];
        } elseif ($user->isEditor()) {
            $stats = [
                'invitations_sent' => Invitation::where('invited_by', $user->id)->count(),
                'pending_responses' => Invitation::where('invited_by', $user->id)
                                                ->where('status', 'pending')->count(),
                'accepted_responses' => Invitation::where('invited_by', $user->id)
                                                 ->where('status', 'accepted')->count(),
                'declined_responses' => Invitation::where('invited_by', $user->id)
                                                 ->where('status', 'declined')->count(),
            ];
        }

        return response()->json(['stats' => $stats]);
    }

    /**
     * Bulk invite reviewers to manuscript
     */
    public function bulkInvite(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isEditor()) {
            return response()->json([
                'message' => 'Only editors can send bulk invitations'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'manuscript_id' => 'required|exists:manuscripts,id',
            'reviewer_ids' => 'required|array|min:1|max:10',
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
            $manuscript = Manuscript::find($request->manuscript_id);
            $successCount = 0;
            $errors = [];

            foreach ($request->reviewer_ids as $reviewerId) {
                try {
                    $reviewer = User::find($reviewerId);
                    
                    if (!$reviewer->isReviewer()) {
                        $errors[] = "{$reviewer->name} is not a reviewer";
                        continue;
                    }

                    // Check if invitation already exists
                    $existingInvitation = Invitation::where('manuscript_id', $request->manuscript_id)
                                                  ->where('reviewer_id', $reviewerId)
                                                  ->first();

                    if ($existingInvitation) {
                        $errors[] = "Invitation already exists for {$reviewer->name}";
                        continue;
                    }

                    // Create invitation
                    $invitation = Invitation::create([
                        'manuscript_id' => $request->manuscript_id,
                        'reviewer_id' => $reviewerId,
                        'invited_by' => $user->id,
                        'status' => 'pending',
                        'invitation_message' => $request->invitation_message ?? "You are invited to review '{$manuscript->title}'",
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
                            'editor_name' => $user->name,
                        ],
                        'action_url' => "/invitations/{$invitation->id}",
                        'priority' => 'high',
                    ]);

                    $successCount++;

                } catch (\Exception $e) {
                    $reviewer = User::find($reviewerId);
                    $errors[] = "Failed to invite {$reviewer->name}";
                }
            }

            return response()->json([
                'message' => "Bulk invitation completed. {$successCount} invitations sent successfully.",
                'success_count' => $successCount,
                'errors' => $errors
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Bulk invitation failed',
                'error' => 'An error occurred while sending invitations'
            ], 500);
        }
    }

    /**
     * Check if user can access invitation
     */
    private function canAccessInvitation($user, Invitation $invitation): bool
    {
        switch ($user->role) {
            case 'admin':
                return true;
            case 'reviewer':
                return $invitation->reviewer_id === $user->id;
            case 'editor':
                return $invitation->invited_by === $user->id ||
                       $invitation->manuscript->current_editor_id === $user->id ||
                       $invitation->manuscript->journal->hasEditor($user);
            default:
                return false;
        }
    }
}
