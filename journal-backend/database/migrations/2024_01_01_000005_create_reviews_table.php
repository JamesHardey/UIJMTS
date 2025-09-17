<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the reviews table for manuscript reviews
     */
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manuscript_id')->constrained('manuscripts');
            $table->foreignId('reviewer_id')->constrained('users');
            $table->foreignId('invitation_id')->constrained('invitations');
            $table->enum('recommendation', [
                'accept', 
                'minor_revision', 
                'major_revision', 
                'reject'
            ]);
            $table->text('comments_to_author');
            $table->text('comments_to_editor')->nullable();
            $table->integer('originality_score')->nullable(); // 1-5 rating
            $table->integer('methodology_score')->nullable(); // 1-5 rating
            $table->integer('clarity_score')->nullable(); // 1-5 rating
            $table->integer('significance_score')->nullable(); // 1-5 rating
            $table->integer('overall_score')->nullable(); // 1-5 rating
            $table->enum('status', ['draft', 'submitted'])->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->json('attachments')->nullable(); // Review supporting files
            $table->timestamps();
            
            // Indexes
            $table->index('manuscript_id');
            $table->index('reviewer_id');
            $table->index('status');
            
            // Unique constraint
            $table->unique(['manuscript_id', 'reviewer_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
