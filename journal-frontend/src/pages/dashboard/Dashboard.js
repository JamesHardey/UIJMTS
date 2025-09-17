import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { 
  DocumentTextIcon,
  UserGroupIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  AcademicCapIcon,
  ChartBarIcon,
  BellIcon,
  EyeIcon,
  PencilIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user } = useAuthStore();
  
  // Redirect authors to their specific dashboard
  if (user?.role === 'author') {
    return <Navigate to="/author/dashboard" replace />;
  }
  const { getManuscripts, getStatistics, getNotificationsByUser, getInvitationsByReviewer } = useDataStore();
  const [stats, setStats] = useState({});
  const [recentManuscripts, setRecentManuscripts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [invitations, setInvitations] = useState([]);

  useEffect(() => {
    // Load dashboard data
    const loadDashboardData = () => {
      const statistics = getStatistics();
      setStats(statistics);

      // Get recent manuscripts based on user role
      let manuscripts = [];
      if (user?.role === 'author') {
        manuscripts = getManuscripts({ author_id: user.id }).slice(0, 5);
      } else if (user?.role === 'reviewer') {
        manuscripts = getManuscripts({ reviewer_id: user.id }).slice(0, 5);
      } else {
        manuscripts = getManuscripts().slice(0, 5);
      }
      setRecentManuscripts(manuscripts);

      // Get notifications
      const userNotifications = getNotificationsByUser(user?.id || 1).slice(0, 5);
      setNotifications(userNotifications);

      // Get invitations for reviewers
      if (user?.role === 'reviewer') {
        const userInvitations = getInvitationsByReviewer(user.id).slice(0, 3);
        setInvitations(userInvitations);
      }
    };

    loadDashboardData();
  }, [user, getManuscripts, getStatistics, getNotificationsByUser, getInvitationsByReviewer]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'revision_requested': return 'bg-orange-100 text-orange-800';
      case 'published': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted': return <ClockIcon className="h-4 w-4" />;
      case 'under_review': return <EyeIcon className="h-4 w-4" />;
      case 'accepted': return <CheckCircleIcon className="h-4 w-4" />;
      case 'revision_requested': return <PencilIcon className="h-4 w-4" />;
      case 'published': return <DocumentTextIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const StatCard = ({ title, value, icon, color, link }) => (
    <div className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${link ? 'cursor-pointer' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon, link, color }) => (
    <Link to={link} className="block">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all hover:scale-105">
        <div className={`p-3 rounded-lg ${color} w-fit mb-4`}>
          {icon}
        </div>
        <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-gray-600 mt-1">
                Faculty of Computing Journal Management System Dashboard
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <BellIcon className="h-6 w-6 text-gray-400" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </div>
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-2 rounded-lg">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Manuscripts"
            value={stats.total_manuscripts || 0}
            icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
            color="bg-blue-100"
          />
          <StatCard
            title="Under Review"
            value={stats.manuscripts_under_review || 0}
            icon={<EyeIcon className="h-6 w-6 text-yellow-600" />}
            color="bg-yellow-100"
          />
          <StatCard
            title="Accepted"
            value={stats.manuscripts_accepted || 0}
            icon={<CheckCircleIcon className="h-6 w-6 text-green-600" />}
            color="bg-green-100"
          />
          <StatCard
            title="Published"
            value={stats.manuscripts_published || 0}
            icon={<DocumentTextIcon className="h-6 w-6 text-purple-600" />}
            color="bg-purple-100"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {user?.role === 'author' && (
                  <>
                    <QuickActionCard
                      title="Submit Manuscript"
                      description="Submit a new research manuscript for publication"
                      icon={<PlusIcon className="h-6 w-6 text-green-600" />}
                      color="bg-green-100"
                      link="/manuscripts/submit"
                    />
                    <QuickActionCard
                      title="My Manuscripts"
                      description="View and manage your submitted manuscripts"
                      icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
                      color="bg-blue-100"
                      link="/manuscripts"
                    />
                  </>
                )}
                {user?.role === 'reviewer' && (
                  <>
                    <QuickActionCard
                      title="Review Invitations"
                      description="View and respond to review invitations"
                      icon={<BellIcon className="h-6 w-6 text-orange-600" />}
                      color="bg-orange-100"
                      link="/reviewer/invitations"
                    />
                    <QuickActionCard
                      title="My Reviews"
                      description="View your completed and pending reviews"
                      icon={<EyeIcon className="h-6 w-6 text-purple-600" />}
                      color="bg-purple-100"
                      link="/reviewer/dashboard"
                    />
                  </>
                )}
                {user?.role === 'editor' && (
                  <>
                    <QuickActionCard
                      title="Editorial Queue"
                      description="Manage manuscripts in the editorial process"
                      icon={<ChartBarIcon className="h-6 w-6 text-indigo-600" />}
                      color="bg-indigo-100"
                      link="/editor/queue"
                    />
                    <QuickActionCard
                      title="Assign Reviewers"
                      description="Assign reviewers to submitted manuscripts"
                      icon={<UserGroupIcon className="h-6 w-6 text-green-600" />}
                      color="bg-green-100"
                      link="/editor/queue"
                    />
                  </>
                )}
                {user?.role === 'admin' && (
                  <>
                    <QuickActionCard
                      title="User Management"
                      description="Manage system users and permissions"
                      icon={<UserGroupIcon className="h-6 w-6 text-blue-600" />}
                      color="bg-blue-100"
                      link="/admin/users"
                    />
                    <QuickActionCard
                      title="System Statistics"
                      description="View comprehensive system analytics"
                      icon={<ChartBarIcon className="h-6 w-6 text-purple-600" />}
                      color="bg-purple-100"
                      link="/admin"
                    />
                  </>
                )}
              </div>
            </div>

            {/* Recent Manuscripts */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Recent Manuscripts</h2>
                <Link to="/manuscripts" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                  View all
                </Link>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                {recentManuscripts.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {recentManuscripts.map((manuscript) => (
                      <div key={manuscript.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              <Link to={`/manuscripts/${manuscript.id}`} className="hover:text-indigo-600">
                                {manuscript.title}
                              </Link>
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              Authors: {manuscript.authors.join(', ')}
                            </p>
                            <p className="text-sm text-gray-500">
                              Submitted: {format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}
                            </p>
                          </div>
                          <div className="ml-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(manuscript.status)}`}>
                              {getStatusIcon(manuscript.status)}
                              <span className="ml-1 capitalize">{manuscript.status.replace('_', ' ')}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-gray-500">
                    No manuscripts found.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Notifications */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Notifications</h2>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                {notifications.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {notifications.map((notification) => (
                      <div key={notification.id} className={`p-4 ${!notification.read ? 'bg-blue-50' : ''}`}>
                        <div className="flex items-start">
                          <div className="flex-shrink-0">
                            <BellIcon className="h-5 w-5 text-gray-400" />
                          </div>
                          <div className="ml-3 flex-1">
                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {format(new Date(notification.created_at), 'MMM dd, yyyy HH:mm')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    No notifications.
                  </div>
                )}
              </div>
            </div>

            {/* Review Invitations (for reviewers) */}
            {user?.role === 'reviewer' && invitations.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Invitations</h2>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="divide-y divide-gray-200">
                    {invitations.map((invitation) => (
                      <div key={invitation.id} className="p-4">
                        <h3 className="text-sm font-medium text-gray-900 mb-2">
                          {invitation.manuscript_title}
                        </h3>
                        <div className="flex items-center justify-between">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            invitation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            invitation.status === 'accepted' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {invitation.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            Due: {format(new Date(invitation.deadline), 'MMM dd')}
                          </span>
                        </div>
                        {invitation.status === 'pending' && (
                          <div className="mt-3 flex space-x-2">
                            <button className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">
                              Accept
                            </button>
                            <button className="text-xs bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* System Info */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-2">Faculty of Computing</h3>
              <p className="text-indigo-100 text-sm mb-4">
                Journal Management System
              </p>
              <div className="space-y-2 text-sm">
                <p>University of Ibadan</p>
                <p>Nigeria</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
