import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon, ClockIcon, CheckCircleIcon, ExclamationTriangleIcon,
  UserGroupIcon, MagnifyingGlassIcon, FunnelIcon, EyeIcon, PencilIcon,
  AcademicCapIcon, CalendarIcon, StarIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';

const EditorQueue = () => {
  const { user } = useAuthStore();
  const { getManuscripts, getUsers } = useDataStore();
  const [manuscripts, setManuscripts] = useState([]);
  const [filteredManuscripts, setFilteredManuscripts] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      const allManuscripts = getManuscripts();
      const allReviewers = getUsers({ role: 'reviewer' });
      
      setManuscripts(allManuscripts);
      setFilteredManuscripts(allManuscripts);
      setReviewers(allReviewers);
      setLoading(false);
    };
    loadData();
  }, [getManuscripts, getUsers]);

  useEffect(() => {
    let filtered = manuscripts;
    
    if (searchTerm) {
      filtered = filtered.filter(manuscript =>
        manuscript.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        manuscript.authors.some(author => author.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(manuscript => manuscript.status === statusFilter);
    }
    
    setFilteredManuscripts(filtered);
  }, [manuscripts, searchTerm, statusFilter]);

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

  const ManuscriptCard = ({ manuscript }) => (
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
            <UserGroupIcon className="h-4 w-4 mr-1" />
            {manuscript.reviewers?.length || 0} reviewers
          </span>
        </div>
        <div className="flex items-center">
          <StarIcon className="h-4 w-4 mr-1" />
          {manuscript.average_rating ? `${manuscript.average_rating.toFixed(1)}/5` : 'No ratings'}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link
            to={`/editor/manuscript/${manuscript.id}`}
            className="flex items-center px-3 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-900 transition-colors"
          >
            <EyeIcon className="h-4 w-4 mr-1" />
            View Details
          </Link>
          {manuscript.status === 'submitted' && (
            <button className="flex items-center px-3 py-2 text-sm font-medium text-green-600 hover:text-green-900 transition-colors">
              <PencilIcon className="h-4 w-4 mr-1" />
              Assign Reviewers
            </button>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {manuscript.status === 'under_review' && (
            <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">
              Due in {Math.max(0, 30 - Math.floor((Date.now() - new Date(manuscript.submitted_date).getTime()) / (1000 * 60 * 60 * 24)))} days
            </span>
          )}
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Editor Queue
              </h1>
              <p className="text-gray-600 mt-1">
                Faculty of Computing Journal Management System - Manuscript Management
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Manuscripts</p>
                <p className="text-2xl font-bold text-gray-900">{manuscripts.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100">
                <DocumentTextIcon className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Under Review</p>
                <p className="text-2xl font-bold text-gray-900">{manuscripts.filter(m => m.status === 'under_review').length}</p>
              </div>
              <div className="p-3 rounded-lg bg-yellow-100">
                <AcademicCapIcon className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Assignment</p>
                <p className="text-2xl font-bold text-gray-900">{manuscripts.filter(m => m.status === 'submitted').length}</p>
              </div>
              <div className="p-3 rounded-lg bg-orange-100">
                <ClockIcon className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accepted</p>
                <p className="text-2xl font-bold text-gray-900">{manuscripts.filter(m => m.status === 'accepted').length}</p>
              </div>
              <div className="p-3 rounded-lg bg-green-100">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search manuscripts by title or author..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FunnelIcon className="h-5 w-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="revision_requested">Revision Requested</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Manuscripts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredManuscripts.map((manuscript) => (
            <ManuscriptCard key={manuscript.id} manuscript={manuscript} />
          ))}
        </div>

        {filteredManuscripts.length === 0 && (
          <div className="text-center py-12">
            <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No manuscripts found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {filteredManuscripts.length} of {manuscripts.length} manuscripts
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
              Previous
            </button>
            <button className="px-3 py-2 text-sm bg-indigo-600 text-white rounded-md">
              1
            </button>
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorQueue;
