import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole = 'admin' }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xs font-semibold text-txt-secondary">Checking authorization...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const allowedRoles = Array.isArray(requiredRole)
    ? requiredRole
    : requiredRole
    ? [requiredRole]
    : [];

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const homeRoute =
      user?.role === 'outlet' ? '/outlet' : user?.role === 'admin' ? '/admin' : '/';
    const homeLabel =
      user?.role === 'outlet'
        ? 'Go to Outlet Portal'
        : user?.role === 'admin'
        ? 'Go to Admin Portal'
        : 'Back to Storefront';

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-card p-6 rounded-[26px] space-y-4 text-center">
          <div className="w-11 h-11 rounded-full bg-accent/15 text-accent-amber flex items-center justify-center mx-auto border border-accent/35">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-white font-heading">
              Restricted Operations Access
            </h2>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Your account ({user.email}) has role{' '}
              <strong className="font-bold text-white">{user.role}</strong>, which does not have
              permission to view this portal.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
            <Link
              to={homeRoute}
              className="px-5 py-2.5 rounded-full btn-flame text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{homeLabel}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-full pill-opt text-xs font-bold"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role === 'outlet' && !user?.outlet?._id && !user?.outlet) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-card p-6 rounded-[26px] space-y-4 text-center">
          <div className="w-11 h-11 rounded-full bg-danger/15 text-danger flex items-center justify-center mx-auto border border-danger/35">
            <Store className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-white font-heading">
              No Outlet Assigned
            </h2>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Your outlet manager account ({user.email}) is not currently linked to a kitchen
              branch. Please ask an Operations Admin to assign an outlet.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-2">
            <Link to="/" className="px-5 py-2.5 rounded-full btn-flame text-xs font-bold">
              Storefront
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-full pill-opt text-xs font-bold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
