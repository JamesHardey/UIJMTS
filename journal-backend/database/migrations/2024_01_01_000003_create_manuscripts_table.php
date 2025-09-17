<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the manuscripts table for journal submissions
     */
    public function up(): void
    {
        Schema::create('manuscripts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('abstract');
            $table->json('keywords'); // Array of keywords
            $table->json('authors'); // Array of author details (name, email, affiliation)
            $table->foreignId('submitter_id')->constrained('users'); // User who submitted
            $table->foreignId('journal_id')->constrained('journals');
            $table->string('file_path'); // Path to manuscript file
            $table->string('file_original_name'); // Original filename
            $table->enum('status', [
                'submitted', 
                'under_review', 
                'reviewed', 
                'accepted', 
                'rejected', 
                'revision_required',
                'published'
            ])->default('submitted');
            $table->foreignId('current_editor_id')->nullable()->constrained('users');
            $table->date('submission_date');
            $table->text('submission_notes')->nullable();
            $table->timestamps();
            
            // Indexes for performance
            $table->index('status');
            $table->index('submitter_id');
            $table->index('journal_id');
            $table->index('current_editor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('manuscripts');
    }
};
