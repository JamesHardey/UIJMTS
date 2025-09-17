import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  DocumentTextIcon,
  EyeIcon,
  PencilIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  UserIcon,
  CalendarIcon,
  TagIcon,
  StarIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import manuscriptService from '../../services/manuscriptService';
import { format } from 'date-fns';

const ManuscriptDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [manuscript, setManuscript] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const loadManuscriptData = async () => {
      try {
      setLoading(true);
        const response = await manuscriptService.getManuscript(id);
        const manuscriptData = response.manuscript;
        
      if (manuscriptData) {
        setManuscript(manuscriptData);
          setReviews(manuscriptData.reviews || []);
        }
      } catch (error) {
        console.error('Error loading manuscript:', error);
        setManuscript(null);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    loadManuscriptData();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'revision_required': return 'bg-orange-100 text-orange-800';
      case 'published': return 'bg-purple-100 text-purple-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted': return <ClockIcon className="h-4 w-4" />;
      case 'under_review': return <EyeIcon className="h-4 w-4" />;
      case 'accepted': return <CheckCircleIcon className="h-4 w-4" />;
      case 'revision_required': return <PencilIcon className="h-4 w-4" />;
      case 'published': return <DocumentTextIcon className="h-4 w-4" />;
      case 'rejected': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'submitted': return 'Submitted';
      case 'under_review': return 'Under Review';
      case 'accepted': return 'Accepted';
      case 'revision_required': return 'Revision Required';
      case 'published': return 'Published';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  const ReviewCard = ({ review }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-lg font-semibold text-gray-900">{review.reviewer?.name || review.reviewer_name}</h4>
          <p className="text-sm text-gray-500">
            Submitted: {format(new Date(review.submitted_at || review.submitted_date), 'MMM dd, yyyy')}
          </p>
        </div>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          review.recommendation === 'accept' ? 'bg-green-100 text-green-800' :
          review.recommendation === 'accept_with_minor_revisions' ? 'bg-blue-100 text-blue-800' :
          review.recommendation === 'revision_requested' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {review.recommendation.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </span>
      </div>

      {/* Ratings */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">{review.overall_rating}/5</div>
          <div className="text-xs text-gray-500">Overall</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">{review.technical_quality}/5</div>
          <div className="text-xs text-gray-500">Technical Quality</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">{review.originality}/5</div>
          <div className="text-xs text-gray-500">Originality</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">{review.clarity}/5</div>
          <div className="text-xs text-gray-500">Clarity</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">{review.significance}/5</div>
          <div className="text-xs text-gray-500">Significance</div>
        </div>
      </div>

      {/* Comments */}
      <div className="space-y-4">
        <div>
          <h5 className="font-medium text-gray-900 mb-2">Comments to Authors</h5>
          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
            {review.comments}
          </p>
        </div>
        {user?.role === 'editor' && review.confidential_comments && (
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Confidential Comments to Editor</h5>
            <p className="text-sm text-gray-700 bg-red-50 p-3 rounded-lg border border-red-200">
              {review.confidential_comments}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!manuscript) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Manuscript not found</h3>
          <p className="mt-1 text-sm text-gray-500">The manuscript you're looking for doesn't exist.</p>
          <div className="mt-6">
            <Link
              to="/manuscripts"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Manuscripts
            </Link>
          </div>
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
                onClick={() => navigate('/manuscripts')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 line-clamp-2">
                  {manuscript.title}
                </h1>
                <p className="text-gray-600 mt-1">
                  Manuscript ID: {manuscript.id} • {format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(manuscript.status)}`}>
                {getStatusIcon(manuscript.status)}
                <span className="ml-1">{getStatusText(manuscript.status)}</span>
              </span>
              {user?.role === 'author' && manuscript.status === 'revision_required' && (
                <Link
                  to={`/manuscripts/${manuscript.id}/revise`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Revise Manuscript
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {['overview', 'reviews', 'timeline'].map((tab) => (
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Abstract */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Abstract</h3>
                <p className="text-gray-700 leading-relaxed">{manuscript.abstract}</p>
              </div>

              {/* Keywords */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <TagIcon className="h-5 w-5 mr-2" />
                  Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {manuscript.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Manuscript File */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Manuscript File
                </h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {manuscript.file_url?.split('/').pop() || 'manuscript.pdf'}
                      </p>
                      <p className="text-sm text-gray-500">PDF Document</p>
                    </div>
                  </div>
                  <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                    Download
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Manuscript Info */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Manuscript Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${getStatusColor(manuscript.status)}`}>
                      {getStatusIcon(manuscript.status)}
                      <span className="ml-1">{getStatusText(manuscript.status)}</span>
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Journal</label>
                    <p className="text-sm text-gray-900 mt-1">{manuscript.journal?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Revision Round</label>
                    <p className="text-sm text-gray-900 mt-1">{manuscript.revision_round}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Submitted Date</label>
                    <p className="text-sm text-gray-900 mt-1">
                      {format(new Date(manuscript.submission_date || manuscript.submitted_date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                    <p className="text-sm text-gray-900 mt-1">
                      {format(new Date(manuscript.updated_at || manuscript.last_updated), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  {manuscript.review_deadline && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Review Deadline</label>
                      <p className="text-sm text-gray-900 mt-1">
                        {format(new Date(manuscript.review_deadline), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Authors */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  Authors
                </h3>
                <div className="space-y-3">
                  {manuscript.authors.map((author, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-indigo-600">
                          {(author.name || author).split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="ml-3">
                        <span className="text-sm text-gray-900">{author.name || author}</span>
                        {author.is_corresponding && (
                          <span className="ml-2 text-xs text-indigo-600 font-medium">(Corresponding)</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assigned Reviewers */}
              {manuscript.invitations && manuscript.invitations.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <EyeIcon className="h-5 w-5 mr-2" />
                    Assigned Reviewers
                  </h3>
                  <div className="space-y-3">
                    {manuscript.invitations.map((invitation, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-green-600">
                              {(invitation.reviewer?.name || 'R').split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <span className="ml-3 text-sm text-gray-900">
                            {invitation.reviewer?.name || 'Unknown Reviewer'}
                          </span>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          invitation.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          invitation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {invitation.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Reviews will appear here once they are completed.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Manuscript Timeline</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Manuscript Submitted</p>
                  <p className="text-sm text-gray-500">
                    {format(new Date(manuscript.submission_date || manuscript.submitted_date), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>
              {manuscript.status !== 'submitted' && (
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Under Review</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(manuscript.updated_at || manuscript.last_updated), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
              {manuscript.status === 'accepted' && (
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Manuscript Accepted</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(manuscript.updated_at || manuscript.last_updated), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
              {manuscript.status === 'published' && (
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Published</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(manuscript.updated_at || manuscript.last_updated), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManuscriptDetail;
