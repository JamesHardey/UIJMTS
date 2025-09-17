<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the invitations table for reviewer invitations
     */
    public function up(): void
    {
        Schema::create('invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manuscript_id')->constrained('manuscripts');
            $table->foreignId('reviewer_id')->constrained('users');
            $table->foreignId('invited_by')->constrained('users'); // Editor who sent invitation
            $table->enum('status', ['pending', 'accepted', 'declined'])->default('pending');
            $table->text('invitation_message')->nullable();
            $table->text('response_message')->nullable();
            $table->timestamp('invited_at');
            $table->timestamp('responded_at')->nullable();
            $table->date('due_date')->nullable(); // Review due date
            $table->timestamps();
            
            // Indexes
            $table->index('reviewer_id');
            $table->index('manuscript_id');
            $table->index('status');
            
            // Unique constraint to prevent duplicate invitations
            $table->unique(['manuscript_id', 'reviewer_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invitations');
    }
};
