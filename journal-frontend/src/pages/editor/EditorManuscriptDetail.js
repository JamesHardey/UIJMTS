import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  DocumentTextIcon, EyeIcon, PencilIcon, ClockIcon, CheckCircleIcon,
  ExclamationTriangleIcon, ArrowLeftIcon, UserIcon, CalendarIcon,
  TagIcon, StarIcon, ChatBubbleLeftRightIcon, AcademicCapIcon,
  XMarkIcon, PlusIcon, PaperClipIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';

const EditorManuscriptDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getManuscriptById, getReviewsByManuscript, getUsers, updateManuscript } = useDataStore();
  const [manuscript, setManuscript] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedReviewers, setSelectedReviewers] = useState([]);

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      const manuscriptData = getManuscriptById(parseInt(id));
      const reviewsData = getReviewsByManuscript(parseInt(id));
      const reviewersData = getUsers({ role: 'reviewer' });
      
      setManuscript(manuscriptData);
      setReviews(reviewsData);
      setReviewers(reviewersData);
      setLoading(false);
    };
    loadData();
  }, [id, getManuscriptById, getReviewsByManuscript, getUsers]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'revision_requested': return 'bg-orange-100 text-orange-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted': return <ClockIcon className="h-4 w-4" />;
      case 'under_review': return <AcademicCapIcon className="h-4 w-4" />;
      case 'revision_requested': return <ExclamationTriangleIcon className="h-4 w-4" />;
      case 'accepted': return <CheckCircleIcon className="h-4 w-4" />;
      case 'rejected': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <DocumentTextIcon className="h-4 w-4" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'submitted': return 'Submitted';
      case 'under_review': return 'Under Review';
      case 'revision_requested': return 'Revision Requested';
      case 'accepted': return 'Accepted';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  const handleAssignReviewers = () => {
    if (selectedReviewers.length === 0) {
      alert('Please select at least one reviewer');
      return;
    }
    
    // Update manuscript with assigned reviewers
    const updatedManuscript = {
      ...manuscript,
      reviewers: selectedReviewers,
      status: 'under_review',
      assigned_date: new Date().toISOString()
    };
    
    updateManuscript(parseInt(id), updatedManuscript);
    setManuscript(updatedManuscript);
    setShowAssignModal(false);
    setSelectedReviewers([]);
  };

  const handleDecision = (decision) => {
    const updatedManuscript = {
      ...manuscript,
      status: decision,
      decision_date: new Date().toISOString(),
      editor_decision: decision
    };
    
    updateManuscript(parseInt(id), updatedManuscript);
    setManuscript(updatedManuscript);
  };

  const ReviewCard = ({ review }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-green-500 to-blue-600 p-2 rounded-full">
            <AcademicCapIcon className="h-4 w-4 text-white" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{review.reviewer_name}</h4>
            <p className="text-sm text-gray-600">{format(new Date(review.submitted_date), 'MMM dd, yyyy')}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center">
            <StarIcon className="h-4 w-4 text-yellow-500 mr-1" />
            <span className="text-sm font-medium">{review.overall_rating}/5</span>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div>
          <h5 className="font-medium text-gray-900 mb-2">Review Summary</h5>
          <p className="text-sm text-gray-700">{review.summary}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h6 className="font-medium text-gray-900 mb-1">Technical Quality</h6>
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${(review.technical_quality / 5) * 100}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{review.technical_quality}/5</span>
            </div>
          </div>
          <div>
            <h6 className="font-medium text-gray-900 mb-1">Originality</h6>
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${(review.originality / 5) * 100}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{review.originality}/5</span>
            </div>
          </div>
        </div>
        
        <div>
          <h6 className="font-medium text-gray-900 mb-1">Recommendation</h6>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            review.recommendation === 'accept' ? 'bg-green-100 text-green-800' :
            review.recommendation === 'minor_revision' ? 'bg-yellow-100 text-yellow-800' :
            review.recommendation === 'major_revision' ? 'bg-orange-100 text-orange-800' :
            'bg-red-100 text-red-800'
          }`}>
            {review.recommendation.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        
        <div>
          <h6 className="font-medium text-gray-900 mb-1">Comments to Author</h6>
          <p className="text-sm text-gray-700">{review.comments_to_author}</p>
        </div>
        
        <div>
          <h6 className="font-medium text-gray-900 mb-1">Comments to Editor</h6>
          <p className="text-sm text-gray-700">{review.comments_to_editor}</p>
        </div>
      </div>
    </div>
  );

  const AssignReviewersModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Assign Reviewers</h3>
          <button
            onClick={() => setShowAssignModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select reviewers for "{manuscript?.title}"
          </p>
          
          <div className="space-y-3">
            {reviewers.map((reviewer) => (
              <label key={reviewer.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={selectedReviewers.includes(reviewer.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedReviewers([...selectedReviewers, reviewer.id]);
                    } else {
                      setSelectedReviewers(selectedReviewers.filter(id => id !== reviewer.id));
                    }
                  }}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="ml-3">
                  <p className="font-medium text-gray-900">{reviewer.name}</p>
                  <p className="text-sm text-gray-600">{reviewer.email}</p>
                  <p className="text-xs text-gray-500">{reviewer.department}</p>
                </div>
              </label>
            ))}
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={() => setShowAssignModal(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAssignReviewers}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              Assign Reviewers
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!manuscript) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Manuscript not found</h3>
          <p className="text-gray-600">The manuscript you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/editor/queue')}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {manuscript.title}
                </h1>
                <p className="text-gray-600 mt-1">
                  Faculty of Computing Journal Management System - Manuscript Details
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(manuscript.status)}`}>
                {getStatusIcon(manuscript.status)}
                <span className="ml-1">{getStatusText(manuscript.status)}</span>
              </span>
              {manuscript.status === 'submitted' && (
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>Assign Reviewers</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {['overview', 'reviews', 'timeline', 'decision'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Manuscript Details */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Manuscript Information</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Abstract</h4>
                      <p className="text-gray-700">{manuscript.abstract}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {manuscript.keywords?.map((keyword, index) => (
                          <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Submitted Date</h4>
                        <p className="text-gray-600">{format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Last Updated</h4>
                        <p className="text-gray-600">{format(new Date(manuscript.last_updated), 'MMM dd, yyyy')}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Authors</h3>
                  <div className="space-y-3">
                    {manuscript.authors?.map((author, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <UserIcon className="h-5 w-5 text-gray-400" />
                        <span className="font-medium text-gray-900">{author}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                      <PaperClipIcon className="h-4 w-4 mr-2" />
                      Download Manuscript
                    </button>
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                      <EyeIcon className="h-4 w-4 mr-2" />
                      View PDF
                    </button>
                    {manuscript.status === 'submitted' && (
                      <button
                        onClick={() => setShowAssignModal(true)}
                        className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                      >
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Assign Reviewers
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Progress</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Assigned Reviewers</span>
                      <span className="font-medium">{manuscript.reviewers?.length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Completed Reviews</span>
                      <span className="font-medium">{reviews.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Average Rating</span>
                      <span className="font-medium">
                        {manuscript.average_rating ? `${manuscript.average_rating.toFixed(1)}/5` : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Reviews ({reviews.length})</h3>
              {manuscript.status === 'submitted' && (
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>Assign Reviewers</span>
                </button>
              )}
            </div>
            
            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <AcademicCapIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                <p className="text-gray-600">Reviews will appear here once they are submitted.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Manuscript Timeline</h3>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-green-500 p-2 rounded-full">
                    <CheckCircleIcon className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Manuscript Submitted</h4>
                    <p className="text-sm text-gray-600">{format(new Date(manuscript.submitted_date), 'MMM dd, yyyy HH:mm')}</p>
                  </div>
                </div>
                
                {manuscript.assigned_date && (
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-500 p-2 rounded-full">
                      <AcademicCapIcon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Reviewers Assigned</h4>
                      <p className="text-sm text-gray-600">{format(new Date(manuscript.assigned_date), 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                  </div>
                )}
                
                {reviews.map((review) => (
                  <div key={review.id} className="flex items-start space-x-4">
                    <div className="bg-purple-500 p-2 rounded-full">
                      <ChatBubbleLeftRightIcon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Review Submitted by {review.reviewer_name}</h4>
                      <p className="text-sm text-gray-600">{format(new Date(review.submitted_date), 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                  </div>
                ))}
                
                {manuscript.decision_date && (
                  <div className="flex items-start space-x-4">
                    <div className="bg-indigo-500 p-2 rounded-full">
                      <DocumentTextIcon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Editorial Decision: {manuscript.editor_decision}</h4>
                      <p className="text-sm text-gray-600">{format(new Date(manuscript.decision_date), 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'decision' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Editorial Decision</h3>
            
            {manuscript.status === 'accepted' || manuscript.status === 'rejected' ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                    manuscript.status === 'accepted' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {manuscript.status === 'accepted' ? (
                      <CheckCircleIcon className="h-8 w-8 text-green-600" />
                    ) : (
                      <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
                    )}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Manuscript {manuscript.status === 'accepted' ? 'Accepted' : 'Rejected'}
                  </h3>
                  <p className="text-gray-600">
                    Decision made on {format(new Date(manuscript.decision_date), 'MMM dd, yyyy')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h4 className="font-medium text-gray-900 mb-4">Make Editorial Decision</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleDecision('accepted')}
                    className="flex items-center justify-center p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 transition-colors"
                  >
                    <CheckCircleIcon className="h-6 w-6 text-green-600 mr-2" />
                    <span className="font-medium text-green-700">Accept Manuscript</span>
                  </button>
                  <button
                    onClick={() => handleDecision('rejected')}
                    className="flex items-center justify-center p-4 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-2" />
                    <span className="font-medium text-red-700">Reject Manuscript</span>
                  </button>
                  <button
                    onClick={() => handleDecision('revision_requested')}
                    className="flex items-center justify-center p-4 border-2 border-orange-200 rounded-lg hover:bg-orange-50 transition-colors"
                  >
                    <PencilIcon className="h-6 w-6 text-orange-600 mr-2" />
                    <span className="font-medium text-orange-700">Request Revision</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAssignModal && <AssignReviewersModal />}
    </div>
  );
};

export default EditorManuscriptDetail;
