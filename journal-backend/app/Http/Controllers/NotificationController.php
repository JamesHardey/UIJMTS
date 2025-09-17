<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

/**
 * NotificationController handles in-app notifications for users
 */
class NotificationController extends Controller
{
    /**
     * List notifications for authenticated user
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = $user->notifications();

        // Filters
        if ($request->filled('type')) {
            $types = explode(',', $request->input('type'));
            $query->whereIn('type', $types);
        }

        if ($request->filled('priority')) {
            $priorities = explode(',', $request->input('priority'));
            $query->whereIn('priority', $priorities);
        }

        if ($request->filled('is_read')) {
            $query->where('is_read', $request->boolean('is_read'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->input('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->input('date_to'));
        }

        $notifications = $query->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($notifications);
    }

    /**
     * Get unread notification count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $user = $request->user();
        $count = $user->notifications()->where('is_read', false)->count();

        return response()->json(['unread_count' => $count]);
    }

    /**
     * Show specific notification
     */
    public function show(Notification $notification, Request $request): JsonResponse
    {
        $user = $request->user();

        // Check if notification belongs to user
        if ($notification->user_id !== $user->id) {
            abort(403, 'Access denied');
        }

        // Mark as read when viewed
        if (!$notification->is_read) {
            $notification->update(['is_read' => true, 'read_at' => now()]);
        }

        return response()->json($notification);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Notification $notification, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($notification->user_id !== $user->id) {
            abort(403, 'Access denied');
        }

        $notification->update([
            'is_read' => true,
            'read_at' => now()
        ]);

        return response()->json([
            'message' => 'Notification marked as read',
            'notification' => $notification
        ]);
    }

    /**
     * Mark notification as unread
     */
    public function markAsUnread(Notification $notification, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($notification->user_id !== $user->id) {
            abort(403, 'Access denied');
        }

        $notification->update([
            'is_read' => false,
            'read_at' => null
        ]);

        return response()->json([
            'message' => 'Notification marked as unread',
            'notification' => $notification
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $count = $user->notifications()
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now()
            ]);

        return response()->json([
            'message' => 'All notifications marked as read',
            'updated_count' => $count
        ]);
    }

    /**
     * Delete notification
     */
    public function destroy(Notification $notification, Request $request): JsonResponse
    {
        $user = $request->user();

        if ($notification->user_id !== $user->id) {
            abort(403, 'Access denied');
        }

        $notification->delete();

        return response()->json(['message' => 'Notification deleted successfully']);
    }

    /**
     * Delete all read notifications
     */
    public function deleteAllRead(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $count = $user->notifications()
            ->where('is_read', true)
            ->delete();

        return response()->json([
            'message' => 'All read notifications deleted',
            'deleted_count' => $count
        ]);
    }

    /**
     * Get notification preferences (placeholder for future feature)
     */
    public function preferences(Request $request): JsonResponse
    {
        $user = $request->user();

        // Default preferences - can be stored in user profile or separate table
        $preferences = [
            'email_notifications' => true,
            'manuscript_submitted' => true,
            'review_invitation' => true,
            'review_submitted' => true,
            'decision_made' => true,
            'manuscript_published' => true,
            'reminder_notifications' => true,
        ];

        return response()->json([
            'user_id' => $user->id,
            'preferences' => $preferences
        ]);
    }

    /**
     * Update notification preferences (placeholder for future feature)
     */
    public function updatePreferences(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email_notifications' => 'boolean',
            'manuscript_submitted' => 'boolean',
            'review_invitation' => 'boolean',
            'review_submitted' => 'boolean',
            'decision_made' => 'boolean',
            'manuscript_published' => 'boolean',
            'reminder_notifications' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        // In future, store preferences in database
        return response()->json(['message' => 'Preferences updated successfully']);
    }

    /**
     * Create notification (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            abort(403, 'Only administrators can create notifications');
        }

        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'type' => 'required|string|max:50',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'priority' => 'required|in:low,normal,high,urgent',
            'action_url' => 'nullable|string|max:255',
            'payload' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $notification = Notification::create([
            'user_id' => $request->user_id,
            'type' => $request->type,
            'title' => $request->title,
            'message' => $request->message,
            'priority' => $request->priority,
            'action_url' => $request->action_url,
            'payload' => $request->payload ?? [],
            'is_read' => false,
        ]);

        return response()->json([
            'message' => 'Notification created successfully',
            'notification' => $notification
        ], 201);
    }

    /**
     * Broadcast notification to multiple users (admin only)
     */
    public function broadcast(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            abort(403, 'Only administrators can broadcast notifications');
        }

        $validator = Validator::make($request->all(), [
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
            'type' => 'required|string|max:50',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'priority' => 'required|in:low,normal,high,urgent',
            'action_url' => 'nullable|string|max:255',
            'payload' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $notifications = [];
        foreach ($request->user_ids as $userId) {
            $notifications[] = [
                'user_id' => $userId,
                'type' => $request->type,
                'title' => $request->title,
                'message' => $request->message,
                'priority' => $request->priority,
                'action_url' => $request->action_url,
                'payload' => json_encode($request->payload ?? []),
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        Notification::insert($notifications);

        return response()->json([
            'message' => 'Notifications broadcasted successfully',
            'sent_count' => count($notifications)
        ], 201);
    }

    /**
     * Get notification statistics (admin only)
     */
    public function statistics(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            abort(403, 'Access denied');
        }

        $stats = [
            'total_notifications' => Notification::count(),
            'unread_notifications' => Notification::where('is_read', false)->count(),
            'notifications_today' => Notification::whereDate('created_at', today())->count(),
            'notifications_this_week' => Notification::where('created_at', '>=', now()->startOfWeek())->count(),
            'by_type' => Notification::selectRaw('type, COUNT(*) as count')
                ->groupBy('type')
                ->orderBy('count', 'desc')
                ->pluck('count', 'type'),
            'by_priority' => Notification::selectRaw('priority, COUNT(*) as count')
                ->groupBy('priority')
                ->orderBy('count', 'desc')
                ->pluck('count', 'priority'),
        ];

        return response()->json($stats);
    }

    /**
     * Get recent notifications for dashboard widget
     */
    public function recent(Request $request): JsonResponse
    {
        $user = $request->user();
        $limit = $request->input('limit', 5);

        $notifications = $user->notifications()
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $user->notifications()->where('is_read', false)->count()
        ]);
    }

    /**
     * Create reminder notifications (system use)
     */
    public function createReminder(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'type' => 'required|string|max:50',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'action_url' => 'nullable|string|max:255',
            'payload' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        // Check if similar reminder already exists (prevent spam)
        $existingReminder = Notification::where('user_id', $request->user_id)
            ->where('type', $request->type)
            ->where('payload', json_encode($request->payload ?? []))
            ->where('created_at', '>', now()->subDay())
            ->first();

        if ($existingReminder) {
            return response()->json(['message' => 'Reminder already sent recently'], 409);
        }

        $notification = Notification::create([
            'user_id' => $request->user_id,
            'type' => $request->type,
            'title' => $request->title,
            'message' => $request->message,
            'priority' => 'normal',
            'action_url' => $request->action_url,
            'payload' => $request->payload ?? [],
            'is_read' => false,
        ]);

        return response()->json([
            'message' => 'Reminder notification created',
            'notification' => $notification
        ], 201);
    }
}
