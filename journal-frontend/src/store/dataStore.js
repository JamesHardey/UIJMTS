import { create } from 'zustand';

// Dummy data for manuscripts
const dummyManuscripts = [
  {
    id: 1,
    title: "Machine Learning Applications in Cybersecurity: A Comprehensive Review",
    authors: ["Dr. Sarah Johnson", "Prof. Michael Chen"],
    status: "under_review",
    submitted_date: "2024-01-15",
    last_updated: "2024-01-20",
    journal: "Faculty of Computing Journal",
    abstract: "This paper presents a comprehensive review of machine learning applications in cybersecurity, focusing on threat detection, anomaly identification, and automated response systems.",
    keywords: ["Machine Learning", "Cybersecurity", "Threat Detection", "AI"],
    file_url: "/manuscripts/ml-cybersecurity.pdf",
    review_deadline: "2024-02-15",
    assigned_reviewers: ["Prof. Emily Rodriguez", "Dr. David Wilson"],
    decision: null,
    revision_round: 1
  },
  {
    id: 2,
    title: "Blockchain Technology in Supply Chain Management: A Systematic Analysis",
    authors: ["Dr. Emily Rodriguez", "Dr. James Brown"],
    status: "accepted",
    submitted_date: "2024-01-10",
    last_updated: "2024-01-25",
    journal: "Faculty of Computing Journal",
    abstract: "This study systematically analyzes the implementation of blockchain technology in supply chain management, examining its benefits, challenges, and future prospects.",
    keywords: ["Blockchain", "Supply Chain", "Distributed Ledger", "Transparency"],
    file_url: "/manuscripts/blockchain-supply-chain.pdf",
    review_deadline: "2024-02-10",
    assigned_reviewers: ["Prof. Sarah Johnson", "Dr. Michael Chen"],
    decision: "accepted",
    revision_round: 2
  },
  {
    id: 3,
    title: "Natural Language Processing for Sentiment Analysis in Social Media",
    authors: ["Prof. David Thompson", "Dr. Lisa Wang"],
    status: "submitted",
    submitted_date: "2024-01-20",
    last_updated: "2024-01-20",
    journal: "Faculty of Computing Journal",
    abstract: "This research explores the application of natural language processing techniques for sentiment analysis in social media platforms, with a focus on accuracy and real-time processing.",
    keywords: ["NLP", "Sentiment Analysis", "Social Media", "Deep Learning"],
    file_url: "/manuscripts/nlp-sentiment-analysis.pdf",
    review_deadline: "2024-02-20",
    assigned_reviewers: [],
    decision: null,
    revision_round: 1
  },
  {
    id: 4,
    title: "Internet of Things (IoT) Security: Challenges and Solutions",
    authors: ["Dr. Michael Chen", "Prof. Sarah Johnson"],
    status: "revision_requested",
    submitted_date: "2024-01-05",
    last_updated: "2024-01-18",
    journal: "Faculty of Computing Journal",
    abstract: "This paper addresses the security challenges in IoT systems and proposes innovative solutions for securing connected devices and networks.",
    keywords: ["IoT", "Security", "Connected Devices", "Network Security"],
    file_url: "/manuscripts/iot-security.pdf",
    review_deadline: "2024-02-05",
    assigned_reviewers: ["Dr. Emily Rodriguez", "Prof. David Thompson"],
    decision: "revision_requested",
    revision_round: 1
  },
  {
    id: 5,
    title: "Cloud Computing Architecture for Educational Institutions",
    authors: ["Dr. James Brown", "Dr. Lisa Wang"],
    status: "published",
    submitted_date: "2023-12-15",
    last_updated: "2024-01-10",
    journal: "Faculty of Computing Journal",
    abstract: "This study presents a comprehensive cloud computing architecture designed specifically for educational institutions, focusing on scalability, security, and cost-effectiveness.",
    keywords: ["Cloud Computing", "Education", "Architecture", "Scalability"],
    file_url: "/manuscripts/cloud-education.pdf",
    review_deadline: "2024-01-15",
    assigned_reviewers: ["Prof. Sarah Johnson", "Dr. Michael Chen"],
    decision: "accepted",
    revision_round: 1
  }
];

// Dummy data for reviews
const dummyReviews = [
  {
    id: 1,
    manuscript_id: 1,
    reviewer_id: 3,
    reviewer_name: "Dr. Emily Rodriguez",
    status: "completed",
    submitted_date: "2024-01-25",
    overall_rating: 4,
    technical_quality: 4,
    originality: 5,
    clarity: 4,
    methodology: 4,
    significance: 5,
    comments: "This is an excellent comprehensive review of machine learning applications in cybersecurity. The paper is well-structured and provides valuable insights. Minor revisions suggested.",
    recommendation: "accept_with_minor_revisions",
    confidential_comments: "The authors should address the limitations of current ML approaches in real-time threat detection."
  },
  {
    id: 2,
    manuscript_id: 1,
    reviewer_id: 5,
    reviewer_name: "Dr. David Wilson",
    status: "completed",
    submitted_date: "2024-01-28",
    overall_rating: 3,
    technical_quality: 4,
    originality: 3,
    clarity: 4,
    methodology: 3,
    significance: 4,
    comments: "Good overview of the topic, but lacks depth in some areas. The methodology section could be more detailed.",
    recommendation: "revision_requested",
    confidential_comments: "The paper needs significant improvements in the methodology section and better discussion of limitations."
  },
  {
    id: 3,
    manuscript_id: 2,
    reviewer_id: 1,
    reviewer_name: "Dr. Sarah Johnson",
    status: "completed",
    submitted_date: "2024-01-22",
    overall_rating: 5,
    technical_quality: 5,
    originality: 4,
    clarity: 5,
    methodology: 5,
    significance: 5,
    comments: "Outstanding systematic analysis of blockchain applications in supply chain management. Well-researched and comprehensive.",
    recommendation: "accept",
    confidential_comments: "This is a high-quality paper that makes a significant contribution to the field."
  }
];

// Dummy data for invitations
const dummyInvitations = [
  {
    id: 1,
    manuscript_id: 3,
    manuscript_title: "Natural Language Processing for Sentiment Analysis in Social Media",
    reviewer_id: 2,
    reviewer_name: "Prof. Michael Chen",
    status: "pending",
    sent_date: "2024-01-22",
    deadline: "2024-02-22",
    response_date: null
  },
  {
    id: 2,
    manuscript_id: 3,
    manuscript_title: "Natural Language Processing for Sentiment Analysis in Social Media",
    reviewer_id: 3,
    reviewer_name: "Dr. Emily Rodriguez",
    status: "accepted",
    sent_date: "2024-01-22",
    deadline: "2024-02-22",
    response_date: "2024-01-23"
  },
  {
    id: 3,
    manuscript_id: 4,
    manuscript_title: "Internet of Things (IoT) Security: Challenges and Solutions",
    reviewer_id: 1,
    reviewer_name: "Dr. Sarah Johnson",
    status: "completed",
    sent_date: "2024-01-08",
    deadline: "2024-02-08",
    response_date: "2024-01-10"
  }
];

// Dummy data for notifications
const dummyNotifications = [
  {
    id: 1,
    user_id: 1,
    type: "manuscript_submitted",
    title: "Manuscript Submitted Successfully",
    message: "Your manuscript 'Machine Learning Applications in Cybersecurity' has been submitted successfully.",
    read: false,
    created_at: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    user_id: 1,
    type: "review_completed",
    title: "Review Completed",
    message: "A review has been completed for your manuscript 'Machine Learning Applications in Cybersecurity'.",
    read: false,
    created_at: "2024-01-25T14:20:00Z"
  },
  {
    id: 3,
    user_id: 2,
    type: "review_invitation",
    title: "Review Invitation",
    message: "You have been invited to review 'Natural Language Processing for Sentiment Analysis in Social Media'.",
    read: true,
    created_at: "2024-01-22T09:15:00Z"
  },
  {
    id: 4,
    user_id: 3,
    type: "manuscript_decision",
    title: "Manuscript Decision",
    message: "A decision has been made on manuscript 'Blockchain Technology in Supply Chain Management'.",
    read: false,
    created_at: "2024-01-25T16:45:00Z"
  }
];

// Dummy data for users
const dummyUsers = [
  {
    id: 1,
    name: "Dr. Sarah Johnson",
    email: "author1@example.com",
    role: "author",
    affiliation: "Faculty of Computing, University of Ibadan",
    department: "Computer Science",
    status: "active",
    created_at: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    name: "Prof. Michael Chen",
    email: "reviewer1@example.com",
    role: "reviewer",
    affiliation: "Faculty of Computing, University of Ibadan",
    department: "Software Engineering",
    status: "active",
    created_at: "2024-01-10T14:20:00Z"
  },
  {
    id: 3,
    name: "Dr. Emily Rodriguez",
    email: "editor1@journal.uibadan.edu.ng",
    role: "editor",
    affiliation: "Faculty of Computing, University of Ibadan",
    department: "Information Systems",
    status: "active",
    created_at: "2024-01-05T09:15:00Z"
  },
  {
    id: 4,
    name: "Prof. David Thompson",
    email: "admin@journal.uibadan.edu.ng",
    role: "admin",
    affiliation: "Faculty of Computing, University of Ibadan",
    department: "Computer Science",
    status: "active",
    created_at: "2024-01-01T08:00:00Z"
  }
];

// Dummy data for journals
const dummyJournals = [
  {
    id: 1,
    name: "Faculty of Computing Journal",
    description: "The official journal of the Faculty of Computing, University of Ibadan",
    issn: "1234-5678",
    editor_in_chief: "Prof. David Thompson",
    status: "active",
    created_at: "2024-01-01T00:00:00Z"
  }
];

export const useDataStore = create((set, get) => ({
  // Manuscripts
  manuscripts: dummyManuscripts,
  reviews: dummyReviews,
  invitations: dummyInvitations,
  notifications: dummyNotifications,
  users: dummyUsers,
  journals: dummyJournals,

  // Manuscript actions
  getManuscripts: (filters = {}) => {
    let filtered = [...get().manuscripts];
    
    if (filters.status) {
      filtered = filtered.filter(m => m.status === filters.status);
    }
    if (filters.author_id) {
      filtered = filtered.filter(m => m.authors.some(author => author.includes(filters.author_id)));
    }
    if (filters.reviewer_id) {
      filtered = filtered.filter(m => m.assigned_reviewers.some(reviewer => reviewer.includes(filters.reviewer_id)));
    }
    
    return filtered;
  },

  getManuscriptById: (id) => {
    return get().manuscripts.find(m => m.id === id);
  },

  addManuscript: (manuscript) => {
    const newManuscript = {
      ...manuscript,
      id: Date.now(),
      submitted_date: new Date().toISOString(),
      last_updated: new Date().toISOString(),
      status: "submitted",
      assigned_reviewers: [],
      decision: null,
      revision_round: 1
    };
    
    set(state => ({
      manuscripts: [...state.manuscripts, newManuscript]
    }));
    
    return newManuscript;
  },

  updateManuscript: (id, updates) => {
    set(state => ({
      manuscripts: state.manuscripts.map(m => 
        m.id === id ? { ...m, ...updates, last_updated: new Date().toISOString() } : m
      )
    }));
  },

  // Review actions
  getReviewsByManuscript: (manuscriptId) => {
    return get().reviews.filter(r => r.manuscript_id === manuscriptId);
  },

  getReviewsByReviewer: (reviewerId) => {
    return get().reviews.filter(r => r.reviewer_id === reviewerId);
  },

  addReview: (review) => {
    const newReview = {
      ...review,
      id: Date.now(),
      submitted_date: new Date().toISOString(),
      status: "completed"
    };
    
    set(state => ({
      reviews: [...state.reviews, newReview]
    }));
    
    return newReview;
  },

  // Invitation actions
  getInvitationsByReviewer: (reviewerId) => {
    return get().invitations.filter(i => i.reviewer_id === reviewerId);
  },

  updateInvitation: (id, updates) => {
    set(state => ({
      invitations: state.invitations.map(i => 
        i.id === id ? { ...i, ...updates } : i
      )
    }));
  },

  // Notification actions
  getNotificationsByUser: (userId) => {
    return get().notifications.filter(n => n.user_id === userId);
  },

  markNotificationAsRead: (id) => {
    set(state => ({
      notifications: state.notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      )
    }));
  },

  addNotification: (notification) => {
    const newNotification = {
      ...notification,
      id: Date.now(),
      created_at: new Date().toISOString(),
      read: false
    };
    
    set(state => ({
      notifications: [...state.notifications, newNotification]
    }));
    
    return newNotification;
  },

  // User actions
  getUsers: (filters = {}) => {
    let filtered = [...get().users];
    
    if (filters.role) {
      filtered = filtered.filter(u => u.role === filters.role);
    }
    if (filters.status) {
      filtered = filtered.filter(u => u.status === filters.status);
    }
    
    return filtered;
  },

  getUserById: (id) => {
    return get().users.find(u => u.id === id);
  },

  // Journal actions
  getJournals: (filters = {}) => {
    let filtered = [...get().journals];
    
    if (filters.status) {
      filtered = filtered.filter(j => j.status === filters.status);
    }
    if (filters.name) {
      filtered = filtered.filter(j => j.name.toLowerCase().includes(filters.name.toLowerCase()));
    }
    
    return filtered;
  },

  addJournal: (journal) => {
    const newJournal = {
      ...journal,
      id: Date.now(),
      created_at: new Date().toISOString(),
      status: "active"
    };
    
    set(state => ({
      journals: [...state.journals, newJournal]
    }));
    
    return newJournal;
  },

  updateJournal: (id, updates) => {
    set(state => ({
      journals: state.journals.map(j => 
        j.id === id ? { ...j, ...updates } : j
      )
    }));
  },

  deleteJournal: (id) => {
    set(state => ({
      journals: state.journals.filter(j => j.id !== id)
    }));
  },

  // Statistics
  getStatistics: () => {
    const manuscripts = get().manuscripts;
    const reviews = get().reviews;
    const users = get().users;
    
    return {
      total_manuscripts: manuscripts.length,
      manuscripts_under_review: manuscripts.filter(m => m.status === "under_review").length,
      manuscripts_accepted: manuscripts.filter(m => m.status === "accepted").length,
      manuscripts_published: manuscripts.filter(m => m.status === "published").length,
      total_reviews: reviews.length,
      completed_reviews: reviews.filter(r => r.status === "completed").length,
      total_users: users.length,
      authors: users.filter(u => u.role === "author").length,
      reviewers: users.filter(u => u.role === "reviewer").length,
      editors: users.filter(u => u.role === "editor").length
    };
  }
}));
