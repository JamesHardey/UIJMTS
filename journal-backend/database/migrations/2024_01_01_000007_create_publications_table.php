<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the publications table for published manuscripts
     */
    public function up(): void
    {
        Schema::create('publications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manuscript_id')->constrained('manuscripts');
            $table->foreignId('journal_id')->constrained('journals');
            $table->string('volume')->nullable();
            $table->string('issue')->nullable();
            $table->integer('page_start')->nullable();
            $table->integer('page_end')->nullable();
            $table->string('doi')->unique()->nullable();
            $table->date('publication_date');
            $table->timestamp('published_at');
            $table->string('pdf_path')->nullable(); // Final published PDF
            $table->json('citation_formats')->nullable(); // Pre-generated citations
            $table->integer('download_count')->default(0);
            $table->integer('view_count')->default(0);
            $table->boolean('is_open_access')->default(true);
            $table->timestamps();
            
            // Indexes
            $table->index('journal_id');
            $table->index('publication_date');
            $table->index('doi');
            $table->unique('manuscript_id'); // One publication per manuscript
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('publications');
    }
};
