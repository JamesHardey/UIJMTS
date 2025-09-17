<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Journal;
use App\Models\Manuscript;
use App\Models\Invitation;
use App\Models\Review;
use App\Models\Decision;
use App\Models\Publication;
use App\Models\Notification;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Creates sample data for the Journal Publication Management System
     */
    public function run(): void
    {
        // Create admin user
        $admin = User::create([
            'name' => 'Dr. Adebayo Johnson',
            'email' => 'admin@journal.uibadan.edu.ng',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'affiliation' => 'University of Ibadan, Faculty of Computing',
            'phone' => '+234-801-234-5678',
            'bio' => 'System Administrator for the Journal Publication Management System',
            'is_active' => true,
        ]);

        // Create editors
        $editor1 = User::create([
            'name' => 'Prof. Funmilayo Adebayo',
            'email' => 'editor1@journal.uibadan.edu.ng',
            'password' => Hash::make('password123'),
            'role' => 'editor',
            'affiliation' => 'University of Ibadan, Department of Computer Science',
            'orcid' => '0000-0000-0000-0001',
            'phone' => '+234-802-345-6789',
            'bio' => 'Professor of Computer Science with expertise in Machine Learning and Data Mining',
            'is_active' => true,
        ]);

        $editor2 = User::create([
            'name' => 'Dr. Olumide Ogunniyi',
            'email' => 'editor2@journal.uibadan.edu.ng',
            'password' => Hash::make('password123'),
            'role' => 'editor',
            'affiliation' => 'University of Ibadan, Department of Information Systems',
            'orcid' => '0000-0000-0000-0002',
            'phone' => '+234-803-456-7890',
            'bio' => 'Senior Lecturer in Information Systems and Software Engineering',
            'is_active' => true,
        ]);

        // Create reviewers
        $reviewer1 = User::create([
            'name' => 'Dr. Kemi Adeyinka',
            'email' => 'reviewer1@example.com',
            'password' => Hash::make('password123'),
            'role' => 'reviewer',
            'affiliation' => 'Lagos State University, Computer Science Department',
            'orcid' => '0000-0000-0000-0003',
            'phone' => '+234-804-567-8901',
            'bio' => 'Researcher in Artificial Intelligence and Natural Language Processing',
            'is_active' => true,
        ]);

        $reviewer2 = User::create([
            'name' => 'Prof. Ibrahim Mohammed',
            'email' => 'reviewer2@example.com',
            'password' => Hash::make('password123'),
            'role' => 'reviewer',
            'affiliation' => 'Ahmadu Bello University, Computer Engineering',
            'orcid' => '0000-0000-0000-0004',
            'phone' => '+234-805-678-9012',
            'bio' => 'Professor of Computer Engineering with focus on Network Security',
            'is_active' => true,
        ]);

        $reviewer3 = User::create([
            'name' => 'Dr. Grace Okoro',
            'email' => 'reviewer3@example.com',
            'password' => Hash::make('password123'),
            'role' => 'reviewer',
            'affiliation' => 'Federal University of Technology, Akure',
            'orcid' => '0000-0000-0000-0005',
            'phone' => '+234-806-789-0123',
            'bio' => 'Senior Lecturer in Software Engineering and Database Systems',
            'is_active' => true,
        ]);

        // Create authors
        $author1 = User::create([
            'name' => 'Taiwo Adebisi',
            'email' => 'author1@example.com',
            'password' => Hash::make('password123'),
            'role' => 'author',
            'affiliation' => 'University of Ibadan, PhD Student',
            'orcid' => '0000-0000-0000-0006',
            'phone' => '+234-807-890-1234',
            'bio' => 'PhD candidate researching Machine Learning applications in Healthcare',
            'is_active' => true,
        ]);

        $author2 = User::create([
            'name' => 'Chinonso Okafor',
            'email' => 'author2@example.com',
            'password' => Hash::make('password123'),
            'role' => 'author',
            'affiliation' => 'University of Lagos, MSc Student',
            'orcid' => '0000-0000-0000-0007',
            'phone' => '+234-808-901-2345',
            'bio' => 'Masters student in Computer Science focusing on Cybersecurity',
            'is_active' => true,
        ]);

        $author3 = User::create([
            'name' => 'Amina Hassan',
            'email' => 'author3@example.com',
            'password' => Hash::make('password123'),
            'role' => 'author',
            'affiliation' => 'Federal University of Technology, Minna',
            'phone' => '+234-809-012-3456',
            'bio' => 'Research Assistant in Data Science and Analytics',
            'is_active' => true,
        ]);

        // Create journals
        $journal1 = Journal::create([
            'name' => 'Journal of Computing Research',
            'shortname' => 'JCR',
            'description' => 'A premier journal for cutting-edge research in computer science, information systems, and computational sciences.',
            'issn' => '1234-5678',
            'e_issn' => '8765-4321',
            'publisher' => 'University of Ibadan Press',
            'editors' => json_encode([$editor1->id, $editor2->id]),
            'is_active' => true,
        ]);

        $journal2 = Journal::create([
            'name' => 'African Journal of Information Technology',
            'shortname' => 'AJIT',
            'description' => 'Dedicated to advancing information technology research in Africa with global impact.',
            'issn' => '2345-6789',
            'e_issn' => '9876-5432',
            'publisher' => 'Faculty of Computing, University of Ibadan',
            'editors' => json_encode([$editor2->id]),
            'is_active' => true,
        ]);

        // Create manuscripts with different statuses
        $manuscript1 = Manuscript::create([
            'title' => 'Machine Learning Approaches for Predicting Student Academic Performance',
            'abstract' => 'This study investigates the application of various machine learning algorithms to predict student academic performance based on demographic, behavioral, and academic factors. We analyzed data from 1,200 undergraduate students and compared the performance of Decision Trees, Random Forest, SVM, and Neural Networks.',
            'keywords' => ['machine learning', 'education', 'predictive analytics', 'academic performance'],
            'authors' => [
                [
                    'name' => 'Taiwo Adebisi',
                    'email' => 'author1@example.com',
                    'affiliation' => 'University of Ibadan, PhD Student',
                    'is_corresponding' => true
                ],
                [
                    'name' => 'Prof. Funmilayo Adebayo',
                    'email' => 'editor1@journal.uibadan.edu.ng',
                    'affiliation' => 'University of Ibadan, Department of Computer Science',
                    'is_corresponding' => false
                ]
            ],
            'submitter_id' => $author1->id,
            'journal_id' => $journal1->id,
            'file_path' => 'uploads/manuscripts/manuscript_1.pdf',
            'file_original_name' => 'ML_Academic_Performance_Study.pdf',
            'status' => 'under_review',
            'current_editor_id' => $editor1->id,
            'submission_date' => now()->subDays(15),
            'submission_notes' => 'This manuscript presents novel findings in educational data mining.',
        ]);

        $manuscript2 = Manuscript::create([
            'title' => 'Blockchain-Based Security Framework for IoT Networks',
            'abstract' => 'Internet of Things (IoT) networks face significant security challenges due to their distributed nature and resource constraints. This paper proposes a blockchain-based security framework that provides authentication, authorization, and data integrity for IoT devices.',
            'keywords' => ['blockchain', 'IoT security', 'distributed systems', 'cryptography'],
            'authors' => [
                [
                    'name' => 'Chinonso Okafor',
                    'email' => 'author2@example.com',
                    'affiliation' => 'University of Lagos, MSc Student',
                    'is_corresponding' => true
                ]
            ],
            'submitter_id' => $author2->id,
            'journal_id' => $journal1->id,
            'file_path' => 'uploads/manuscripts/manuscript_2.pdf',
            'file_original_name' => 'Blockchain_IoT_Security.pdf',
            'status' => 'reviewed',
            'current_editor_id' => $editor2->id,
            'submission_date' => now()->subDays(30),
            'submission_notes' => 'Novel approach to IoT security using blockchain technology.',
        ]);

        $manuscript3 = Manuscript::create([
            'title' => 'Data Mining Techniques for Healthcare Analytics in Nigeria',
            'abstract' => 'This research explores the application of data mining techniques to healthcare data in Nigeria, focusing on disease prediction and treatment optimization. We present case studies from three major hospitals and discuss the challenges of implementing data analytics in resource-limited settings.',
            'keywords' => ['data mining', 'healthcare analytics', 'Nigeria', 'disease prediction'],
            'authors' => [
                [
                    'name' => 'Amina Hassan',
                    'email' => 'author3@example.com',
                    'affiliation' => 'Federal University of Technology, Minna',
                    'is_corresponding' => true
                ]
            ],
            'submitter_id' => $author3->id,
            'journal_id' => $journal2->id,
            'file_path' => 'uploads/manuscripts/manuscript_3.pdf',
            'file_original_name' => 'Healthcare_Data_Mining_Nigeria.pdf',
            'status' => 'published',
            'current_editor_id' => $editor2->id,
            'submission_date' => now()->subDays(90),
            'submission_notes' => 'Important contribution to healthcare informatics in developing countries.',
        ]);

        // Create invitations
        $invitation1 = Invitation::create([
            'manuscript_id' => $manuscript1->id,
            'reviewer_id' => $reviewer1->id,
            'invited_by' => $editor1->id,
            'status' => 'accepted',
            'invitation_message' => 'We would like to invite you to review this manuscript on machine learning in education. Your expertise in AI would be valuable.',
            'response_message' => 'I am pleased to accept this review invitation.',
            'invited_at' => now()->subDays(12),
            'responded_at' => now()->subDays(10),
            'due_date' => now()->addDays(9),
        ]);

        $invitation2 = Invitation::create([
            'manuscript_id' => $manuscript1->id,
            'reviewer_id' => $reviewer3->id,
            'invited_by' => $editor1->id,
            'status' => 'accepted',
            'invitation_message' => 'Your background in software engineering would provide valuable insights for this manuscript review.',
            'response_message' => 'Thank you for the invitation. I accept.',
            'invited_at' => now()->subDays(12),
            'responded_at' => now()->subDays(11),
            'due_date' => now()->addDays(9),
        ]);

        $invitation3 = Invitation::create([
            'manuscript_id' => $manuscript2->id,
            'reviewer_id' => $reviewer2->id,
            'invited_by' => $editor2->id,
            'status' => 'accepted',
            'invitation_message' => 'Given your expertise in network security, we would appreciate your review of this blockchain-IoT security paper.',
            'response_message' => 'I am available to review this interesting work.',
            'invited_at' => now()->subDays(25),
            'responded_at' => now()->subDays(23),
            'due_date' => now()->subDays(2),
        ]);

        // Create reviews
        $review1 = Review::create([
            'manuscript_id' => $manuscript1->id,
            'reviewer_id' => $reviewer1->id,
            'invitation_id' => $invitation1->id,
            'recommendation' => 'minor_revision',
            'comments_to_author' => 'This is a well-written paper with solid methodology. However, I suggest the following improvements: 1) Include more recent related work, 2) Provide more details on the feature selection process, 3) Discuss the limitations more thoroughly.',
            'comments_to_editor' => 'The paper makes a good contribution but needs minor revisions before acceptance.',
            'originality_score' => 4,
            'methodology_score' => 4,
            'clarity_score' => 3,
            'significance_score' => 4,
            'overall_score' => 4,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(3),
        ]);

        $review2 = Review::create([
            'manuscript_id' => $manuscript2->id,
            'reviewer_id' => $reviewer2->id,
            'invitation_id' => $invitation3->id,
            'recommendation' => 'accept',
            'comments_to_author' => 'Excellent work on blockchain-based IoT security. The proposed framework is novel and well-evaluated. The paper is clearly written and makes significant contributions to the field.',
            'comments_to_editor' => 'This is high-quality research that should be accepted for publication.',
            'originality_score' => 5,
            'methodology_score' => 5,
            'clarity_score' => 4,
            'significance_score' => 5,
            'overall_score' => 5,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(5),
        ]);

        // Create decisions
        $decision1 = Decision::create([
            'manuscript_id' => $manuscript2->id,
            'editor_id' => $editor2->id,
            'decision' => 'accept',
            'comments' => 'Based on the positive reviewer feedback and the quality of the work, I am pleased to accept this manuscript for publication.',
            'author_feedback' => 'Congratulations! Your manuscript has been accepted for publication. Please prepare the final version according to our publication guidelines.',
            'decision_date' => now()->subDays(2),
            'is_final' => true,
            'review_summary' => [
                [
                    'reviewer_id' => $reviewer2->id,
                    'reviewer_name' => 'Prof. Ibrahim Mohammed',
                    'recommendation' => 'accept',
                    'overall_score' => 5,
                    'average_score' => 4.75
                ]
            ],
        ]);

        // Create publication for the accepted manuscript
        $publication1 = Publication::create([
            'manuscript_id' => $manuscript3->id,
            'journal_id' => $journal2->id,
            'volume' => '15',
            'issue' => '2',
            'page_start' => 45,
            'page_end' => 62,
            'doi' => '10.1234/ajit.2024.15.2.45',
            'publication_date' => now()->subDays(30),
            'published_at' => now()->subDays(30),
            'pdf_path' => 'uploads/publications/pub_1.pdf',
            'citation_formats' => [
                'apa' => 'Hassan, A. (2024). Data Mining Techniques for Healthcare Analytics in Nigeria. African Journal of Information Technology, 15(2), 45-62. https://doi.org/10.1234/ajit.2024.15.2.45',
                'mla' => 'Hassan, Amina. "Data Mining Techniques for Healthcare Analytics in Nigeria." African Journal of Information Technology 15.2 (2024): 45-62. Web. https://doi.org/10.1234/ajit.2024.15.2.45',
                'chicago' => 'Hassan, Amina. "Data Mining Techniques for Healthcare Analytics in Nigeria." African Journal of Information Technology 15, no. 2 (2024): 45-62. https://doi.org/10.1234/ajit.2024.15.2.45'
            ],
            'download_count' => 127,
            'view_count' => 542,
            'is_open_access' => true,
        ]);

        // Create sample notifications
        $notifications = [
            [
                'user_id' => $author1->id,
                'type' => 'review_submitted',
                'title' => 'Review Submitted',
                'message' => 'A review has been submitted for your manuscript "Machine Learning Approaches for Predicting Student Academic Performance"',
                'payload' => ['manuscript_id' => $manuscript1->id],
                'action_url' => "/manuscripts/{$manuscript1->id}",
                'priority' => 'high',
                'is_read' => false,
                'created_at' => now()->subDays(3),
            ],
            [
                'user_id' => $author2->id,
                'type' => 'decision_made',
                'title' => 'Editorial Decision Made',
                'message' => 'A decision has been made for your manuscript "Blockchain-Based Security Framework for IoT Networks": Accept',
                'payload' => ['manuscript_id' => $manuscript2->id, 'decision' => 'accept'],
                'action_url' => "/manuscripts/{$manuscript2->id}",
                'priority' => 'high',
                'is_read' => true,
                'read_at' => now()->subDays(1),
                'created_at' => now()->subDays(2),
            ],
            [
                'user_id' => $reviewer1->id,
                'type' => 'review_invitation',
                'title' => 'Review Invitation',
                'message' => 'You have been invited to review "Machine Learning Approaches for Predicting Student Academic Performance"',
                'payload' => ['invitation_id' => $invitation1->id],
                'action_url' => "/invitations/{$invitation1->id}",
                'priority' => 'medium',
                'is_read' => true,
                'read_at' => now()->subDays(10),
                'created_at' => now()->subDays(12),
            ],
            [
                'user_id' => $author3->id,
                'type' => 'manuscript_published',
                'title' => 'Manuscript Published',
                'message' => 'Your manuscript "Data Mining Techniques for Healthcare Analytics in Nigeria" has been published in African Journal of Information Technology',
                'payload' => ['publication_id' => $publication1->id],
                'action_url' => "/publications/{$publication1->id}",
                'priority' => 'high',
                'is_read' => true,
                'read_at' => now()->subDays(25),
                'created_at' => now()->subDays(30),
            ]
        ];

        foreach ($notifications as $notificationData) {
            Notification::create($notificationData);
        }

        echo "✓ Database seeded successfully with sample data for Journal Publication Management System\n";
        echo "✓ Created 1 admin, 2 editors, 3 reviewers, and 3 authors\n";
        echo "✓ Created 2 journals with 3 manuscripts in different stages\n";
        echo "✓ Created sample invitations, reviews, decisions, and publications\n";
        echo "✓ Created sample notifications for different user types\n";
        echo "\nLogin credentials:\n";
        echo "Admin: admin@journal.uibadan.edu.ng / password123\n";
        echo "Editor 1: editor1@journal.uibadan.edu.ng / password123\n";
        echo "Editor 2: editor2@journal.uibadan.edu.ng / password123\n";
        echo "Reviewer 1: reviewer1@example.com / password123\n";
        echo "Author 1: author1@example.com / password123\n";
    }
}
