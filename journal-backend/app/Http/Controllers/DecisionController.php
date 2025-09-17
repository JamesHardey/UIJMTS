<?php

namespace App\Http\Controllers;

use App\Models\Decision;
use App\Models\Manuscript;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\JsonResponse;

/**
 * DecisionController handles editorial decisions on manuscripts
 */
class DecisionController extends Controller
{
    /**
     * List decisions with filtering and pagination
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Decision::query();

        // Role-based access
        if ($user->isEditor()) {
            $query->where('editor_id', $user->id);
        } elseif (!$user->isAdmin()) {
            abort(403, 'Access denied');
        }

        // Filters
        if ($request->filled('manuscript_id')) {
            $query->where('manuscript_id', $request->input('manuscript_id'));
        }

        if ($request->filled('decision')) {
            $decisions = explode(',', $request->input('decision'));
            $query->whereIn('decision', $decisions);
        }

        if ($request->filled('is_final')) {
            $query->where('is_final', $request->boolean('is_final'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('decision_date', '>=', $request->input('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('decision_date', '<=', $request->input('date_to'));
        }

        $decisions = $query->with(['manuscript', 'editor'])
            ->orderBy('decision_date', 'desc')
            ->paginate(15);

        return response()->json($decisions);
    }

    /**
     * Create a new editorial decision
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor()) {
            abort(403, 'Only editors can make decisions');
        }

        $validator = Validator::make($request->all(), [
            'manuscript_id' => 'required|exists:manuscripts,id',
            'decision' => 'required|in:accept,reject,major_revision,minor_revision,resubmit',
            'comments' => 'required|string|max:2000',
            'is_final' => 'boolean',
            'due_date' => 'nullable|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $manuscript = Manuscript::findOrFail($request->manuscript_id);

        // Check if editor has permission to make decision on this manuscript
        if ($manuscript->current_editor_id !== $user->id && !$user->isAdmin()) {
            abort(403, 'You are not assigned to this manuscript');
        }

        $decision = Decision::create([
            'manuscript_id' => $request->manuscript_id,
            'editor_id' => $user->id,
            'decision' => $request->decision,
            'comments' => $request->comments,
            'is_final' => $request->boolean('is_final', false),
            'due_date' => $request->due_date,
            'decision_date' => now(),
        ]);

        // Update manuscript status based on decision
        $this->updateManuscriptStatus($manuscript, $request->decision);

        // Send notification to author
        $this->notifyAuthor($manuscript, $decision);

        return response()->json([
            'message' => 'Decision recorded successfully',
            'decision' => $decision->load(['manuscript', 'editor'])
        ], 201);
    }

    /**
     * Show specific decision
     */
    public function show(Decision $decision, Request $request): JsonResponse
    {
        $user = $request->user();

        // Authorization: Editor who made decision, manuscript author, or admin
        if (!$user->isAdmin() && 
            $decision->editor_id !== $user->id && 
            $decision->manuscript->submitter_id !== $user->id) {
            abort(403, 'Access denied');
        }

        $decision->load(['manuscript.submitter', 'editor']);

        return response()->json($decision);
    }

    /**
     * Update a decision (editors only, within time limit)
     */
    public function update(Decision $decision, Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->isEditor() || ($decision->editor_id !== $user->id && !$user->isAdmin())) {
            abort(403, 'Access denied');
        }

        // Check if decision can still be modified (within 24 hours)
        if ($decision->created_at->diffInHours(now()) > 24 && !$user->isAdmin()) {
            return response()->json(['message' => 'Decision cannot be modified after 24 hours'], 422);
        }

        $validator = Validator::make($request->all(), [
            'decision' => 'sometimes|required|in:accept,reject,major_revision,minor_revision,resubmit',
            'comments' => 'sometimes|required|string|max:2000',
            'is_final' => 'sometimes|boolean',
            'due_date' => 'nullable|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }

        $decision->update($request->only(['decision', 'comments', 'is_final', 'due_date']));

        // Update manuscript status if decision changed
        if ($request->filled('decision')) {
            $this->updateManuscriptStatus($decision->manuscript, $request->decision);
        }

        return response()->json([
            'message' => 'Decision updated successfully',
            'decision' => $decision->load(['manuscript', 'editor'])
        ]);
    }

    /**
     * Delete a decision (admin only)
     */
    public function destroy(Decision $decision, Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            abort(403, 'Only administrators can delete decisions');
        }

        $decision->delete();

        return response()->json(['message' => 'Decision deleted successfully']);
    }

    /**
     * Get manuscript decision history
     */
    public function manuscriptHistory(Manuscript $manuscript, Request $request): JsonResponse
    {
        $user = $request->user();

        // Authorization check
        $canView = false;
        if ($user->isAdmin() || $user->isEditor()) {
            $canView = true;
        } elseif ($user->isAuthor() && $manuscript->submitter_id === $user->id) {
            $canView = true;
        }

        if (!$canView) {
            abort(403, 'Access denied');
        }

        $decisions = Decision::where('manuscript_id', $manuscript->id)
            ->with('editor')
            ->orderBy('decision_date', 'desc')
            ->get();

        return response()->json([
            'manuscript' => $manuscript->only(['id', 'title', 'status']),
            'decisions' => $decisions
        ]);
    }

    /**
     * Get editor's decision statistics
     */
    public function editorStats(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor() && !$user->isAdmin()) {
            abort(403, 'Access denied');
        }

        $editorId = $user->isAdmin() && $request->filled('editor_id') 
            ? $request->input('editor_id') 
            : $user->id;

        $stats = [
            'total_decisions' => Decision::where('editor_id', $editorId)->count(),
            'decisions_this_month' => Decision::where('editor_id', $editorId)
                ->whereMonth('decision_date', now()->month)
                ->whereYear('decision_date', now()->year)
                ->count(),
            'by_decision_type' => Decision::where('editor_id', $editorId)
                ->selectRaw('decision, COUNT(*) as count')
                ->groupBy('decision')
                ->pluck('count', 'decision'),
            'avg_time_to_decision' => $this->getAverageDecisionTime($editorId),
        ];

        return response()->json($stats);
    }

    /**
     * Get pending decisions (manuscripts awaiting decision)
     */
    public function pendingDecisions(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isEditor()) {
            abort(403, 'Access denied');
        }

        // Get manuscripts assigned to editor that need decisions
        $manuscripts = Manuscript::where('current_editor_id', $user->id)
            ->whereIn('status', ['under_review', 'reviewed'])
            ->with(['submitter', 'reviews.reviewer', 'decisions' => function ($query) {
                $query->latest();
            }])
            ->get();

        // Filter manuscripts that need decisions
        $pendingDecisions = $manuscripts->filter(function ($manuscript) {
            $lastDecision = $manuscript->decisions->first();
            
            // No decision yet, or last decision requires author action and author has responded
            return !$lastDecision || 
                   (in_array($lastDecision->decision, ['major_revision', 'minor_revision']) && 
                    $manuscript->status === 'submitted');
        });

        return response()->json([
            'pending_count' => $pendingDecisions->count(),
            'manuscripts' => $pendingDecisions->values()
        ]);
    }

    /**
     * Update manuscript status based on decision
     */
    private function updateManuscriptStatus(Manuscript $manuscript, string $decision): void
    {
        $statusMap = [
            'accept' => Manuscript::STATUS_ACCEPTED,
            'reject' => Manuscript::STATUS_REJECTED,
            'major_revision' => Manuscript::STATUS_REVISION_REQUIRED,
            'minor_revision' => Manuscript::STATUS_REVISION_REQUIRED,
            'resubmit' => Manuscript::STATUS_REVISION_REQUIRED,
        ];

        if (isset($statusMap[$decision])) {
            $manuscript->update(['status' => $statusMap[$decision]]);
        }
    }

    /**
     * Notify author about decision
     */
    private function notifyAuthor(Manuscript $manuscript, Decision $decision): void
    {
        $decisionLabels = [
            'accept' => 'Accepted',
            'reject' => 'Rejected',
            'major_revision' => 'Major Revision Required',
            'minor_revision' => 'Minor Revision Required',
            'resubmit' => 'Resubmission Required',
        ];

        $manuscript->submitter->notifications()->create([
            'type' => 'decision_made',
            'title' => 'Decision on your manuscript',
            'message' => "Your manuscript '{$manuscript->title}' has been {$decisionLabels[$decision->decision]}.",
            'payload' => [
                'manuscript_id' => $manuscript->id,
                'decision_id' => $decision->id,
                'decision' => $decision->decision
            ],
            'priority' => 'high',
            'action_url' => "/manuscripts/{$manuscript->id}"
        ]);
    }

    /**
     * Calculate average time to decision for editor
     */
    private function getAverageDecisionTime(int $editorId): ?float
    {
        $decisions = Decision::where('editor_id', $editorId)
            ->with('manuscript')
            ->get();

        if ($decisions->isEmpty()) {
            return null;
        }

        $totalHours = 0;
        $count = 0;

        foreach ($decisions as $decision) {
            $manuscript = $decision->manuscript;
            if ($manuscript && $manuscript->submission_date) {
                $hours = $manuscript->submission_date->diffInHours($decision->decision_date);
                $totalHours += $hours;
                $count++;
            }
        }

        return $count > 0 ? round($totalHours / $count, 1) : null;
    }
}
