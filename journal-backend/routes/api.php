<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ManuscriptController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\DecisionController;
use App\Http\Controllers\PublicationController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes (no authentication required)
Route::prefix('public')->group(function () {
    // Public publications archive
    Route::get('/publications', [PublicationController::class, 'index']);
    Route::get('/publications/{publication}', [PublicationController::class, 'show']);
    Route::get('/publications/{publication}/download', [PublicationController::class, 'download']);
    
    // Public journal information
    Route::get('/journals', [JournalController::class, 'publicIndex']);
    Route::get('/journals/{journal}', [JournalController::class, 'publicShow']);
    
    // Health check
    Route::get('/health', function () {
        return response()->json([
            'status' => 'ok',
            'timestamp' => now()->toISOString(),
            'service' => 'Journal Publication Management System API'
        ]);
    });
});

// Authentication routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    
    // Protected auth routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::put('/password', [AuthController::class, 'changePassword']);
    });
});

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    
    // Dashboard routes
    Route::prefix('dashboard')->group(function () {
        Route::get('/', [DashboardController::class, 'index']);
        Route::get('/stats', [DashboardController::class, 'stats']);
        Route::get('/recent-activity', [DashboardController::class, 'recentActivity']);
    });
    
    // Manuscript routes
    Route::prefix('manuscripts')->group(function () {
        Route::get('/', [ManuscriptController::class, 'index']);
        Route::post('/', [ManuscriptController::class, 'store']);
        Route::get('/{manuscript}', [ManuscriptController::class, 'show']);
        Route::put('/{manuscript}', [ManuscriptController::class, 'update']);
        Route::delete('/{manuscript}', [ManuscriptController::class, 'destroy']);
        Route::get('/{manuscript}/download', [ManuscriptController::class, 'download']);
        
        // Editor-only manuscript actions
        Route::middleware('role:editor')->group(function () {
            Route::post('/{manuscript}/assign-editor', [ManuscriptController::class, 'assignEditor']);
            Route::post('/{manuscript}/assign-reviewers', [ManuscriptController::class, 'assignReviewers']);
        });
        
        // Manuscript revisions
        Route::post('/{manuscript}/revisions', [ManuscriptController::class, 'submitRevision']);
        Route::get('/{manuscript}/revisions', [ManuscriptController::class, 'getRevisions']);
    });
    
    // Invitation routes
    Route::prefix('invitations')->group(function () {
        Route::get('/', [InvitationController::class, 'index']);
        Route::post('/', [InvitationController::class, 'store']);
        Route::get('/{invitation}', [InvitationController::class, 'show']);
        Route::post('/{invitation}/respond', [InvitationController::class, 'respond']);
        
        // Editor actions
        Route::middleware('role:editor')->group(function () {
            Route::put('/{invitation}', [InvitationController::class, 'update']);
            Route::delete('/{invitation}', [InvitationController::class, 'destroy']);
        });
    });
    
    // Review routes
    Route::prefix('reviews')->group(function () {
        Route::get('/', [ReviewController::class, 'index']);
        Route::post('/', [ReviewController::class, 'store']);
        Route::get('/{review}', [ReviewController::class, 'show']);
        Route::put('/{review}', [ReviewController::class, 'update']);
        Route::post('/{review}/submit', [ReviewController::class, 'submit']);
        Route::delete('/{review}', [ReviewController::class, 'destroy']);
        
        // Review attachments
        Route::post('/{review}/attachments', [ReviewController::class, 'uploadAttachment']);
        Route::delete('/{review}/attachments/{filename}', [ReviewController::class, 'deleteAttachment']);
    });
    
    // Decision routes
    Route::prefix('decisions')->group(function () {
        Route::get('/', [DecisionController::class, 'index']);
        Route::post('/', [DecisionController::class, 'store']);
        Route::get('/{decision}', [DecisionController::class, 'show']);
        Route::put('/{decision}', [DecisionController::class, 'update']);
        Route::delete('/{decision}', [DecisionController::class, 'destroy']);
        
        // Decision history and stats
        Route::get('/manuscripts/{manuscript}/history', [DecisionController::class, 'manuscriptHistory']);
        Route::get('/editor/stats', [DecisionController::class, 'editorStats']);
        Route::get('/editor/pending', [DecisionController::class, 'pendingDecisions']);
    });
    
    // Publication routes
    Route::prefix('publications')->group(function () {
        Route::get('/', [PublicationController::class, 'index']);
        Route::post('/', [PublicationController::class, 'store']);
        Route::get('/{publication}', [PublicationController::class, 'show']);
        Route::put('/{publication}', [PublicationController::class, 'update']);
        Route::delete('/{publication}', [PublicationController::class, 'destroy']);
        
        // Publication specific routes
        Route::get('/{publication}/citation', [PublicationController::class, 'citation']);
        Route::get('/{publication}/download', [PublicationController::class, 'download']);
        Route::get('/journals/{journal}', [PublicationController::class, 'byJournal']);
        Route::get('/journals/{journal}/volumes', [PublicationController::class, 'volumeStructure']);
        
        // Statistics and search
        Route::get('/admin/statistics', [PublicationController::class, 'statistics']);
        Route::get('/search', [PublicationController::class, 'search']);
    });
    
    // Journal routes
    Route::prefix('journals')->group(function () {
        Route::get('/', [JournalController::class, 'index']);
        Route::get('/{journal}', [JournalController::class, 'show']);
        
        // Admin-only journal management
        Route::middleware('role:admin')->group(function () {
            Route::post('/', [JournalController::class, 'store']);
            Route::put('/{journal}', [JournalController::class, 'update']);
            Route::delete('/{journal}', [JournalController::class, 'destroy']);
            Route::post('/{journal}/editors', [JournalController::class, 'addEditor']);
            Route::delete('/{journal}/editors/{user}', [JournalController::class, 'removeEditor']);
        });
    });
    
    // Notification routes
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::get('/recent', [NotificationController::class, 'recent']);
        Route::get('/{notification}', [NotificationController::class, 'show']);
        
        // Mark read/unread
        Route::post('/{notification}/mark-read', [NotificationController::class, 'markAsRead']);
        Route::post('/{notification}/mark-unread', [NotificationController::class, 'markAsUnread']);
        Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
        
        // Delete notifications
        Route::delete('/{notification}', [NotificationController::class, 'destroy']);
        Route::delete('/read/all', [NotificationController::class, 'deleteAllRead']);
        
        // Preferences
        Route::get('/preferences', [NotificationController::class, 'preferences']);
        Route::put('/preferences', [NotificationController::class, 'updatePreferences']);
        
        // Admin only routes
        Route::middleware('role:admin')->group(function () {
            Route::post('/', [NotificationController::class, 'store']);
            Route::post('/broadcast', [NotificationController::class, 'broadcast']);
            Route::get('/admin/statistics', [NotificationController::class, 'statistics']);
        });
        
        // System reminders
        Route::post('/reminders', [NotificationController::class, 'createReminder']);
    });
    
    // User management routes (Admin only)
    Route::middleware('role:admin')->prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::post('/', [UserController::class, 'store']);
        Route::get('/{user}', [UserController::class, 'show']);
        Route::put('/{user}', [UserController::class, 'update']);
        Route::delete('/{user}', [UserController::class, 'destroy']);
        Route::put('/{user}/role', [UserController::class, 'updateRole']);
        Route::put('/{user}/status', [UserController::class, 'updateStatus']);
        
        // Get users by role for assignments
        Route::get('/by-role/{role}', [UserController::class, 'getByRole']);
    });
    
    // File upload routes
    Route::prefix('files')->group(function () {
        Route::post('/upload', [ManuscriptController::class, 'uploadFile']);
        Route::delete('/{filename}', [ManuscriptController::class, 'deleteFile']);
    });
    
    // Search routes
    Route::prefix('search')->group(function () {
        Route::get('/manuscripts', [ManuscriptController::class, 'search']);
        Route::get('/publications', [PublicationController::class, 'search']);
        Route::get('/users', [UserController::class, 'search']);
    });
});

// Role-based middleware routes
Route::middleware(['auth:sanctum', 'role:editor,admin'])->group(function () {
    // Editor and Admin specific routes
    Route::get('/editor/queue', [ManuscriptController::class, 'editorQueue']);
    Route::get('/editor/assignments', [ManuscriptController::class, 'editorAssignments']);
});

Route::middleware(['auth:sanctum', 'role:reviewer'])->group(function () {
    // Reviewer specific routes
    Route::get('/reviewer/invitations', [InvitationController::class, 'reviewerInvitations']);
    Route::get('/reviewer/assignments', [ReviewController::class, 'reviewerAssignments']);
});

Route::middleware(['auth:sanctum', 'role:author'])->group(function () {
    // Author specific routes
    Route::get('/author/manuscripts', [ManuscriptController::class, 'authorManuscripts']);
    Route::get('/author/submissions', [ManuscriptController::class, 'authorSubmissions']);
});

// Fallback route for API
Route::fallback(function () {
    return response()->json([
        'message' => 'API endpoint not found',
        'status' => 404
    ], 404);
});
