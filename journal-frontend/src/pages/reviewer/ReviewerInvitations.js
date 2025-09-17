import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BellIcon, ClockIcon, CheckCircleIcon, ExclamationTriangleIcon,
  AcademicCapIcon, CalendarIcon, EyeIcon, DocumentTextIcon,
  MagnifyingGlassIcon, FunnelIcon, UserIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';

const ReviewerInvitations = () => {
  const { user } = useAuthStore();
  const { getInvitationsByReviewer, updateInvitation } = useDataStore();
  const [invitations, setInvitations] = useState([]);
  const [filteredInvitations, setFilteredInvitations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInvitations = () => {
      setLoading(true);
      const allInvitations = getInvitationsByReviewer(user?.id || 1);
      setInvitations(allInvitations);
      setFilteredInvitations(allInvitations);
      setLoading(false);
    };
    loadInvitations();
  }, [user, getInvitationsByReviewer]);

  useEffect(() => {
    let filtered = invitations;
    
    if (searchTerm) {
      filtered = filtered.filter(invitation =>
        invitation.manuscript_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invitation.editor_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(invitation => invitation.status === statusFilter);
    }
    
    setFilteredInvitations(filtered);
  }, [invitations, searchTerm, statusFilter]);

  const handleAcceptInvitation = (invitationId) => {
    const updatedInvitation = {
      ...invitations.find(inv => inv.id === invitationId),
      status: 'accepted',
      response_date: new Date().toISOString()
    };
    
    updateInvitation(invitationId, updatedInvitation);
    setInvitations(invitations.map(inv => 
      inv.id === invitationId ? updatedInvitation : inv
    ));
  };

  const handleDeclineInvitation = (invitationId) => {
    const updatedInvitation = {
      ...invitations.find(inv => inv.id === invitationId),
      status: 'declined',
      response_date: new Date().toISOString()
    };
    
    updateInvitation(invitationId, updatedInvitation);
    setInvitations(invitations.map(inv => 
      inv.id === invitationId ? updatedInvitation : inv
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'declined': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <ClockIcon className="h-4 w-4" />;
      case 'accepted': return <CheckCircleIcon className="h-4 w-4" />;
      case 'declined': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <BellIcon className="h-4 w-4" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pending Response';
      case 'accepted': return 'Accepted';
      case 'declined': return 'Declined';
      default: return status;
    }
  };

  const InvitationCard = ({ invitation }) => {
    const daysRemaining = Math.max(0, Math.ceil((new Date(invitation.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-full">
              <BellIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">{invitation.manuscript_title}</h3>
              <p className="text-sm text-gray-600">Invitation from {invitation.editor_name}</p>
            </div>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invitation.status)}`}>
            {getStatusIcon(invitation.status)}
            <span className="ml-1">{getStatusText(invitation.status)}</span>
          </span>
        </div>
        
        <div className="space-y-3 mb-4">
          <p className="text-sm text-gray-700">{invitation.message}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Sent: {format(new Date(invitation.sent_date), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <ClockIcon className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Due: {format(new Date(invitation.due_date), 'MMM dd, yyyy')}</span>
            </div>
          </div>
          
          {invitation.status === 'pending' && daysRemaining > 0 && (
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-yellow-600">
                {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining to respond
              </span>
            </div>
          )}
          
          {invitation.status === 'pending' && daysRemaining <= 0 && (
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-600">Response deadline has passed</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Link
              to={`/reviewer/invitation/${invitation.id}`}
              className="flex items-center px-3 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-900 transition-colors"
            >
              <EyeIcon className="h-4 w-4 mr-1" />
              View Details
            </Link>
            {invitation.manuscript_id && (
              <Link
                to={`/reviewer/manuscript/${invitation.manuscript_id}`}
                className="flex items-center px-3 py-2 text-sm font-medium text-green-600 hover:text-green-900 transition-colors"
              >
                <DocumentTextIcon className="h-4 w-4 mr-1" />
                View Manuscript
              </Link>
            )}
          </div>
          
          {invitation.status === 'pending' && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleAcceptInvitation(invitation.id)}
                className="flex items-center px-3 py-2 text-sm font-medium text-green-600 hover:text-green-900 transition-colors"
              >
                <CheckCircleIcon className="h-4 w-4 mr-1" />
                Accept
              </button>
              <button
                onClick={() => handleDeclineInvitation(invitation.id)}
                className="flex items-center px-3 py-2 text-sm font-medium text-red-600 hover:text-red-900 transition-colors"
              >
                <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                Decline
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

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
                Review Invitations
              </h1>
              <p className="text-gray-600 mt-1">
                Faculty of Computing Journal Management System - Manage Review Invitations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
                <BellIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Invitations</p>
                <p className="text-2xl font-bold text-gray-900">{invitations.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100">
                <BellIcon className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Response</p>
                <p className="text-2xl font-bold text-gray-900">{invitations.filter(inv => inv.status === 'pending').length}</p>
              </div>
              <div className="p-3 rounded-lg bg-yellow-100">
                <ClockIcon className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accepted</p>
                <p className="text-2xl font-bold text-gray-900">{invitations.filter(inv => inv.status === 'accepted').length}</p>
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
                  placeholder="Search invitations by manuscript title or editor..."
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
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="declined">Declined</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Invitations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredInvitations.map((invitation) => (
            <InvitationCard key={invitation.id} invitation={invitation} />
          ))}
        </div>

        {filteredInvitations.length === 0 && (
          <div className="text-center py-12">
            <BellIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No invitations found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {filteredInvitations.length} of {invitations.length} invitations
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

export default ReviewerInvitations;
