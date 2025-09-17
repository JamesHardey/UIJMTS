import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon,
  DocumentTextIcon,
  PlusIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  CogIcon,
  XMarkIcon,
  AcademicCapIcon,
  BookOpenIcon,
  PencilSquareIcon,
  EyeIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';

const Sidebar = ({ onClose }) => {
  const location = useLocation();
  const { user, hasRole } = useAuthStore();

  const navigation = [
    {
      name: 'Dashboard',
      href: user?.role === 'author' ? '/author/dashboard' : '/dashboard',
      icon: HomeIcon,
      roles: ['author', 'reviewer', 'editor', 'admin']
    },
    // Author Navigation
    {
      name: 'Submit Manuscript',
      href: '/manuscripts/submit',
      icon: PlusIcon,
      roles: ['author']
    },
    {
      name: 'My Manuscripts',
      href: '/manuscripts',
      icon: DocumentTextIcon,
      roles: ['author']
    },
    {
      name: 'Author Profile',
      href: '/author/profile',
      icon: UserIcon,
      roles: ['author']
    },
    // Reviewer Navigation
    {
      name: 'Review Invitations',
      href: '/reviewer/invitations',
      icon: ClipboardDocumentListIcon,
      roles: ['reviewer']
    },
    {
      name: 'My Reviews',
      href: '/reviewer/dashboard',
      icon: PencilSquareIcon,
      roles: ['reviewer']
    },
    // Editor Navigation
    {
      name: 'Editor Queue',
      href: '/editor/queue',
      icon: EyeIcon,
      roles: ['editor']
    },
    // Admin Navigation
    {
      name: 'User Management',
      href: '/admin/users',
      icon: UserGroupIcon,
      roles: ['admin']
    },
    {
      name: 'Journal Management',
      href: '/admin/journals',
      icon: BookOpenIcon,
      roles: ['admin']
    },
    {
      name: 'System Settings',
      href: '/admin',
      icon: CogIcon,
      roles: ['admin']
    },
  ];

  const filteredNavigation = navigation.filter(item =>
    item.roles.includes(user?.role)
  );

  return (
    <div className="flex flex-col w-full h-full bg-white border-r border-secondary-200">
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-secondary-200">
        <div className="flex items-center">
          <AcademicCapIcon className="h-8 w-8 text-primary-600" />
          <div className="ml-3">
            <h1 className="text-lg font-semibold text-secondary-900">UIJMTS</h1>
            <p className="text-xs text-secondary-500">Journal System</p>
          </div>
        </div>
        
        {/* Close button for mobile */}
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-2 rounded-md text-secondary-400 hover:text-secondary-500 hover:bg-secondary-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-secondary-200">
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-primary-600 font-medium text-sm">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-secondary-900">
              {user?.name}
            </p>
            <p className="text-xs text-secondary-500 capitalize">
              {user?.role}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {filteredNavigation.map((item) => {
          const isActive = location.pathname === item.href || 
                          (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={`${
                isActive
                  ? 'sidebar-nav-item-active'
                  : 'sidebar-nav-item-inactive'
              }`}
            >
              <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-secondary-200">
        <div className="text-xs text-secondary-500 text-center">
          <p>University of Ibadan</p>
          <p>Faculty of Computing</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
