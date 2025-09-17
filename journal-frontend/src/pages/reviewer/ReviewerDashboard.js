import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon, ClockIcon, CheckCircleIcon, ExclamationTriangleIcon,
  AcademicCapIcon, BellIcon, StarIcon, CalendarIcon, EyeIcon,
  PencilIcon, ChartBarIcon, UserGroupIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';

const ReviewerDashboard = () => {
  const { user } = useAuthStore();
  const { getManuscripts, getReviewsByReviewer, getInvitationsByReviewer } = useDataStore();
  const [assignedManuscripts, setAssignedManuscripts] = useState([]);
  const [completedReviews, setCompletedReviews] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      
      // Get manuscripts assigned to this reviewer
      const allManuscripts = getManuscripts();
      const reviewerManuscripts = allManuscripts.filter(manuscript => 
        manuscript.reviewers?.includes(user?.id || 1)
      );
      
      // Get completed reviews by this reviewer
      const reviews = getReviewsByReviewer(user?.id || 1);
      
      // Get pending invitations
      const invitations = getInvitationsByReviewer(user?.id || 1);
      
      setAssignedManuscripts(reviewerManuscripts);
      setCompletedReviews(reviews);
      setPendingInvitations(invitations);
      setLoading(false);
    };
    loadData();
  }, [user, getManuscripts, getReviewsByReviewer, getInvitationsByReviewer]);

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

  const StatCard = ({ title, value, icon, color, description }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const ManuscriptCard = ({ manuscript }) => {
    const daysRemaining = Math.max(0, 30 - Math.floor((Date.now() - new Date(manuscript.submitted_date).getTime()) / (1000 * 60 * 60 * 24)));
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
              <DocumentTextIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">{manuscript.title}</h3>
              <p className="text-sm text-gray-600">by {manuscript.authors.join(', ')}</p>
            </div>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(manuscript.status)}`}>
            {getStatusIcon(manuscript.status)}
            <span className="ml-1">{getStatusText(manuscript.status)}</span>
          </span>
        </div>
        
        <div className="space-y-3 mb-4">
          <p className="text-sm text-gray-700 line-clamp-2">{manuscript.abstract}</p>
          <div className="flex flex-wrap gap-2">
            {manuscript.keywords?.slice(0, 3).map((keyword, index) => (
              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                {keyword}
              </span>
            ))}
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <CalendarIcon className="h-4 w-4 mr-1" />
              {format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}
            </span>
            <span className="flex items-center">
              <StarIcon className="h-4 w-4 mr-1" />
              {manuscript.average_rating ? `${manuscript.average_rating.toFixed(1)}/5` : 'No ratings'}
            </span>
          </div>
          {daysRemaining > 0 && (
            <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">
              Due in {daysRemaining} days
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <Link
            to={`/reviewer/manuscript/${manuscript.id}`}
            className="flex items-center px-3 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-900 transition-colors"
          >
            <EyeIcon className="h-4 w-4 mr-1" />
            View Details
          </Link>
          <Link
            to={`/reviewer/review/${manuscript.id}`}
            className="flex items-center px-3 py-2 text-sm font-medium text-green-600 hover:text-green-900 transition-colors"
          >
            <PencilIcon className="h-4 w-4 mr-1" />
            Submit Review
          </Link>
        </div>
      </div>
    );
  };

  const InvitationCard = ({ invitation }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-full">
            <BellIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{invitation.manuscript_title}</h3>
            <p className="text-sm text-gray-600">Review invitation from editor</p>
          </div>
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          invitation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
        }`}>
          {invitation.status === 'pending' ? 'Pending Response' : 'Accepted'}
        </span>
      </div>
      
      <div className="space-y-3 mb-4">
        <p className="text-sm text-gray-700">{invitation.message}</p>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span className="flex items-center">
            <CalendarIcon className="h-4 w-4 mr-1" />
            {format(new Date(invitation.sent_date), 'MMM dd, yyyy')}
          </span>
          <span className="flex items-center">
            <ClockIcon className="h-4 w-4 mr-1" />
            Due: {format(new Date(invitation.due_date), 'MMM dd, yyyy')}
          </span>
        </div>
      </div>
      
      {invitation.status === 'pending' && (
        <div className="flex items-center space-x-2">
          <button className="flex items-center px-3 py-2 text-sm font-medium text-green-600 hover:text-green-900 transition-colors">
            <CheckCircleIcon className="h-4 w-4 mr-1" />
            Accept
          </button>
          <button className="flex items-center px-3 py-2 text-sm font-medium text-red-600 hover:text-red-900 transition-colors">
            <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
            Decline
          </button>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Reviewer Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Faculty of Computing Journal Management System - Review Management
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Assigned Manuscripts"
            value={assignedManuscripts.length}
            icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
            color="bg-blue-100"
            description="Currently assigned"
          />
          <StatCard
            title="Completed Reviews"
            value={completedReviews.length}
            icon={<CheckCircleIcon className="h-6 w-6 text-green-600" />}
            color="bg-green-100"
            description="Reviews submitted"
          />
          <StatCard
            title="Pending Invitations"
            value={pendingInvitations.filter(inv => inv.status === 'pending').length}
            icon={<BellIcon className="h-6 w-6 text-orange-600" />}
            color="bg-orange-100"
            description="Awaiting response"
          />
          <StatCard
            title="Average Rating"
            value={completedReviews.length > 0 ? 
              (completedReviews.reduce((sum, review) => sum + review.overall_rating, 0) / completedReviews.length).toFixed(1) : 
              'N/A'
            }
            icon={<StarIcon className="h-6 w-6 text-purple-600" />}
            color="bg-purple-100"
            description="Your review quality"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/reviewer/assignments" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <DocumentTextIcon className="h-6 w-6 text-blue-600 mr-3" />
              <span className="font-medium text-gray-900">View Assignments</span>
            </Link>
            <Link to="/reviewer/invitations" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <BellIcon className="h-6 w-6 text-orange-600 mr-3" />
              <span className="font-medium text-gray-900">Review Invitations</span>
            </Link>
            <Link to="/reviewer/history" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <ChartBarIcon className="h-6 w-6 text-purple-600 mr-3" />
              <span className="font-medium text-gray-900">Review History</span>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Assigned Manuscripts */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Assigned Manuscripts</h3>
              <Link to="/reviewer/assignments" className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                View all
              </Link>
            </div>
            
            {assignedManuscripts.length > 0 ? (
              <div className="space-y-4">
                {assignedManuscripts.slice(0, 3).map((manuscript) => (
                  <ManuscriptCard key={manuscript.id} manuscript={manuscript} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No assigned manuscripts</h3>
                <p className="text-gray-600">You don't have any manuscripts assigned for review yet.</p>
              </div>
            )}
          </div>

          {/* Pending Invitations */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Review Invitations</h3>
              <Link to="/reviewer/invitations" className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                View all
              </Link>
            </div>
            
            {pendingInvitations.length > 0 ? (
              <div className="space-y-4">
                {pendingInvitations.slice(0, 3).map((invitation) => (
                  <InvitationCard key={invitation.id} invitation={invitation} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
                <BellIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending invitations</h3>
                <p className="text-gray-600">You don't have any review invitations at the moment.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Reviews */}
        {completedReviews.length > 0 && (
          <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
              <Link to="/reviewer/history" className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                View all
              </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manuscript</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recommendation</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {completedReviews.slice(0, 5).map((review) => (
                      <tr key={review.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {review.manuscript_title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <StarIcon className="h-4 w-4 text-yellow-500 mr-1" />
                            {review.overall_rating}/5
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            review.recommendation === 'accept' ? 'bg-green-100 text-green-800' :
                            review.recommendation === 'minor_revision' ? 'bg-yellow-100 text-yellow-800' :
                            review.recommendation === 'major_revision' ? 'bg-orange-100 text-orange-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {review.recommendation.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {format(new Date(review.submitted_date), 'MMM dd, yyyy')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewerDashboard;
