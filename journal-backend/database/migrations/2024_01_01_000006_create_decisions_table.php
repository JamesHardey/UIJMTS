<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the decisions table for editorial decisions
     */
    public function up(): void
    {
        Schema::create('decisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manuscript_id')->constrained('manuscripts');
            $table->foreignId('editor_id')->constrained('users');
            $table->enum('decision', [
                'accept',
                'minor_revision',
                'major_revision',
                'reject',
                'withdraw'
            ]);
            $table->text('comments'); // Decision rationale and feedback
            $table->text('author_feedback')->nullable(); // Feedback to be sent to author
            $table->timestamp('decision_date');
            $table->date('revision_due_date')->nullable(); // If revision required
            $table->boolean('is_final')->default(false); // Is this the final decision?
            $table->json('review_summary')->nullable(); // Summary of reviews considered
            $table->timestamps();
            
            // Indexes
            $table->index('manuscript_id');
            $table->index('editor_id');
            $table->index('decision');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('decisions');
    }
};
