import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  DocumentTextIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import manuscriptService from '../../services/manuscriptService';
import { format } from 'date-fns';

const ManuscriptList = () => {
  const { user } = useAuthStore();
  const [manuscripts, setManuscripts] = useState([]);
  const [filteredManuscripts, setFilteredManuscripts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0
  });

  useEffect(() => {
    const loadManuscripts = async () => {
      try {
        setLoading(true);
        const response = await manuscriptService.getAuthorManuscripts({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page: pagination.current_page,
          per_page: pagination.per_page
        });
        
        setManuscripts(response.manuscripts || []);
        setFilteredManuscripts(response.manuscripts || []);
        setPagination(response.pagination || pagination);
      } catch (error) {
        console.error('Error loading manuscripts:', error);
        setManuscripts([]);
        setFilteredManuscripts([]);
      } finally {
        setLoading(false);
      }
    };

    loadManuscripts();
  }, [user, statusFilter, pagination.current_page]);

  useEffect(() => {
    // Filter manuscripts based on search term
    let filtered = manuscripts;

    if (searchTerm) {
      filtered = filtered.filter(manuscript =>
        manuscript.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        manuscript.authors.some(author => 
          author.name ? author.name.toLowerCase().includes(searchTerm.toLowerCase()) :
          author.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    setFilteredManuscripts(filtered);
  }, [manuscripts, searchTerm]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'revision_requested': return 'bg-orange-100 text-orange-800';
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
      case 'revision_requested': return <PencilIcon className="h-4 w-4" />;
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
      case 'revision_requested': return 'Revision Requested';
      case 'published': return 'Published';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  const ManuscriptCard = ({ manuscript }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              <Link to={`/manuscripts/${manuscript.id}`} className="hover:text-indigo-600">
                {manuscript.title}
              </Link>
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              Authors: {manuscript.authors.map(author => author.name || author).join(', ')}
            </p>
            <p className="text-sm text-gray-500 mb-3">
              Submitted: {format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {manuscript.keywords.map((keyword, index) => (
                <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
          <div className="ml-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(manuscript.status)}`}>
              {getStatusIcon(manuscript.status)}
              <span className="ml-1">{getStatusText(manuscript.status)}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>Journal: {manuscript.journal?.name || 'Unknown'}</span>
            <span>Round: {manuscript.revision_round}</span>
            {manuscript.review_deadline && (
              <span>Review Deadline: {format(new Date(manuscript.review_deadline), 'MMM dd, yyyy')}</span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Link
              to={`/manuscripts/${manuscript.id}`}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <EyeIcon className="h-4 w-4 mr-1" />
              View Details
            </Link>
            {manuscript.status === 'revision_required' && (
              <Link
                to={`/manuscripts/${manuscript.id}/revise`}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <PencilIcon className="h-4 w-4 mr-1" />
                Revise
              </Link>
            )}
          </div>
        </div>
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Manuscripts</h1>
              <p className="text-gray-600 mt-1">
                Manage your research manuscripts and track their progress
              </p>
            </div>
            <Link
              to="/manuscripts/submit"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Submit New Manuscript
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search manuscripts by title or authors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="sm:w-48">
              <div className="relative">
                <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="revision_required">Revision Required</option>
                  <option value="accepted">Accepted</option>
                  <option value="published">Published</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            Showing {filteredManuscripts.length} of {manuscripts.length} manuscripts
          </p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>Total: {manuscripts.length}</span>
            <span>Under Review: {manuscripts.filter(m => m.status === 'under_review').length}</span>
            <span>Accepted: {manuscripts.filter(m => m.status === 'accepted').length}</span>
            <span>Published: {manuscripts.filter(m => m.status === 'published').length}</span>
          </div>
        </div>

        {/* Manuscripts Grid */}
        {filteredManuscripts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredManuscripts.map((manuscript) => (
              <ManuscriptCard key={manuscript.id} manuscript={manuscript} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No manuscripts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by submitting your first manuscript.'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <div className="mt-6">
                <Link
                  to="/manuscripts/submit"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Submit Your First Manuscript
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManuscriptList;
