import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BellIcon, 
  Bars3Icon, 
  UserCircleIcon,
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
  UserIcon,
  CogIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuthStore();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="sticky top-0 z-10 bg-white shadow-sm border-b border-secondary-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                type="button"
                className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-secondary-500 hover:text-secondary-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                onClick={onMenuClick}
              >
                <span className="sr-only">Open sidebar</span>
                <Bars3Icon className="h-6 w-6" />
              </button>
            </div>

            {/* Logo/Title for desktop */}
            <div className="flex-shrink-0 flex items-center ml-4 md:ml-0">
              <h1 className="text-lg font-semibold text-secondary-900">
                Journal Management System
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                className="bg-white p-1 rounded-full text-secondary-400 hover:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <span className="sr-only">View notifications</span>
                <BellIcon className="h-6 w-6" />
                {/* Notification badge */}
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-white">3</span>
                </span>
              </button>

              {/* Notifications dropdown */}
              {notificationsOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="py-1">
                    <div className="px-4 py-2 border-b border-secondary-100">
                      <h3 className="text-sm font-medium text-secondary-900">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {/* Sample notifications */}
                      <Link
                        to="/notifications"
                        className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100"
                        onClick={() => setNotificationsOpen(false)}
                      >
                        <div className="flex items-start">
                          <div className="flex-shrink-0 mt-1">
                            <div className="h-2 w-2 bg-primary-500 rounded-full"></div>
                          </div>
                          <div className="ml-3 flex-1">
                            <p className="font-medium">New manuscript submitted</p>
                            <p className="text-xs text-secondary-500 mt-1">
                              "AI in Healthcare" - Review required
                            </p>
                          </div>
                        </div>
                      </Link>
                      <Link
                        to="/notifications"
                        className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100"
                        onClick={() => setNotificationsOpen(false)}
                      >
                        <div className="flex items-start">
                          <div className="flex-shrink-0 mt-1">
                            <div className="h-2 w-2 bg-primary-500 rounded-full"></div>
                          </div>
                          <div className="ml-3 flex-1">
                            <p className="font-medium">Review invitation</p>
                            <p className="text-xs text-secondary-500 mt-1">
                              You have been invited to review a manuscript
                            </p>
                          </div>
                        </div>
                      </Link>
                    </div>
                    <div className="border-t border-secondary-100">
                      <Link
                        to="/notifications"
                        className="block px-4 py-2 text-sm text-primary-600 hover:text-primary-500 text-center"
                        onClick={() => setNotificationsOpen(false)}
                      >
                        View all notifications
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileDropdownRef}>
              <div>
                <button
                  type="button"
                  className="max-w-xs bg-white flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                >
                  <span className="sr-only">Open user menu</span>
                  <div className="flex items-center space-x-2">
                    <UserCircleIcon className="h-8 w-8 text-secondary-400" />
                    <div className="hidden md:block text-left">
                      <div className="text-sm font-medium text-secondary-900">
                        {user?.name}
                      </div>
                      <div className="text-xs text-secondary-500 capitalize">
                        {user?.role}
                      </div>
                    </div>
                    <ChevronDownIcon className="h-4 w-4 text-secondary-400" />
                  </div>
                </button>
              </div>

              {/* Profile dropdown menu */}
              {profileDropdownOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="py-1">
                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <UserIcon className="mr-3 h-4 w-4" />
                      Your Profile
                    </Link>
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <CogIcon className="mr-3 h-4 w-4" />
                      Settings
                    </Link>
                    <div className="border-t border-secondary-100"></div>
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100"
                    >
                      <ArrowRightOnRectangleIcon className="mr-3 h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
