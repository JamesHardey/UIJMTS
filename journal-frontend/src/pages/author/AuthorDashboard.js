import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  PlusIcon,
  ChartBarIcon,
  EyeIcon,
  BellIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import manuscriptService from '../../services/manuscriptService';
import { format } from 'date-fns';

const AuthorDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    total_manuscripts: 0,
    submitted: 0,
    under_review: 0,
    accepted: 0,
    published: 0,
    revision_required: 0,
    rejected: 0
  });
  const [recentManuscripts, setRecentManuscripts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        
        // Get author's manuscripts
        const response = await manuscriptService.getAuthorManuscripts({ per_page: 100 });
        const manuscripts = response.manuscripts || [];
        
        // Calculate statistics
        const newStats = {
          total_manuscripts: manuscripts.length,
          submitted: manuscripts.filter(m => m.status === 'submitted').length,
          under_review: manuscripts.filter(m => m.status === 'under_review').length,
          accepted: manuscripts.filter(m => m.status === 'accepted').length,
          published: manuscripts.filter(m => m.status === 'published').length,
          revision_required: manuscripts.filter(m => m.status === 'revision_required').length,
          rejected: manuscripts.filter(m => m.status === 'rejected').length
        };
        
        setStats(newStats);
        setRecentManuscripts(manuscripts.slice(0, 5));
        
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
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
                Author Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.name?.split(' ')[0]}! Manage your research manuscripts
              </p>
            </div>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-2 rounded-lg">
              <AcademicCapIcon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Manuscripts"
            value={stats.total_manuscripts}
            icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
            color="bg-blue-100"
          />
          <StatCard
            title="Under Review"
            value={stats.under_review}
            icon={<EyeIcon className="h-6 w-6 text-yellow-600" />}
            color="bg-yellow-100"
          />
          <StatCard
            title="Accepted"
            value={stats.accepted}
            icon={<CheckCircleIcon className="h-6 w-6 text-green-600" />}
            color="bg-green-100"
          />
          <StatCard
            title="Published"
            value={stats.published}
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
                <QuickActionCard
                  title="Submit New Manuscript"
                  description="Submit a new research manuscript for publication"
                  icon={<PlusIcon className="h-6 w-6 text-green-600" />}
                  color="bg-green-100"
                  link="/manuscripts/submit"
                />
                <QuickActionCard
                  title="View All Manuscripts"
                  description="View and manage your submitted manuscripts"
                  icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
                  color="bg-blue-100"
                  link="/manuscripts"
                />
                <QuickActionCard
                  title="Revision Required"
                  description="Manuscripts that need revision"
                  icon={<PencilIcon className="h-6 w-6 text-orange-600" />}
                  color="bg-orange-100"
                  link="/manuscripts?status=revision_required"
                />
                <QuickActionCard
                  title="Publication History"
                  description="View your published works"
                  icon={<ChartBarIcon className="h-6 w-6 text-purple-600" />}
                  color="bg-purple-100"
                  link="/manuscripts?status=published"
                />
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
                              Authors: {manuscript.authors.map(author => author.name || author).join(', ')}
                            </p>
                            <p className="text-sm text-gray-500">
                              Submitted: {format(new Date(manuscript.submission_date || manuscript.submitted_date), 'MMM dd, yyyy')}
                            </p>
                          </div>
                          <div className="ml-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(manuscript.status)}`}>
                              {getStatusIcon(manuscript.status)}
                              <span className="ml-1">{getStatusText(manuscript.status)}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-gray-500">
                    <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No manuscripts yet</h3>
                    <p className="text-gray-500 mb-4">Get started by submitting your first manuscript.</p>
                    <Link
                      to="/manuscripts/submit"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Submit Your First Manuscript
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Status Breakdown */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Status Breakdown</h2>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Submitted</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.submitted}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Under Review</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.under_review}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Revision Required</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.revision_required}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Accepted</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.accepted}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Published</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.published}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Rejected</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{stats.rejected}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Author Info */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-2">Author Profile</h3>
              <p className="text-indigo-100 text-sm mb-4">
                {user?.name}
              </p>
              <div className="space-y-2 text-sm">
                <p>{user?.email}</p>
                <p>{user?.affiliation || 'Faculty of Computing, University of Ibadan'}</p>
                <p>{user?.department || 'Computer Science'}</p>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Tips for Authors</h3>
              <div className="space-y-3 text-sm text-blue-800">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Ensure your manuscript follows the journal's formatting guidelines</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Include all required sections: abstract, keywords, and references</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Respond promptly to revision requests</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Keep your contact information up to date</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorDashboard;
