import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole = 'admin' }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#14295A]">
        <div className="text-xs font-semibold text-[#DCE4F3]">Checking authorization...</div>
      </div>
    );
  }

  // Not logged in -> send to global login page with return url
  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const allowedRoles = Array.isArray(requiredRole)
    ? requiredRole
    : requiredRole
    ? [requiredRole]
    : [];

  // Logged in but insufficient role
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
      <div className="min-h-screen flex items-center justify-center bg-[#14295A]/80 p-4">
        <div className="max-w-md w-full bg-[#FBF7EF] p-6 rounded-card border border-[#E2D3B8] shadow-2xl space-y-4 text-center">
          <div className="w-11 h-11 rounded-full bg-[#C9A24A]/20 text-[#9C7A2E] flex items-center justify-center mx-auto border border-[#C9A24A]/40">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#14295A] font-heading">
              Restricted Operations Access
            </h2>
            <p className="text-xs text-[#3A5BA0] leading-relaxed">
              Your account ({user.email}) has role{' '}
              <strong className="font-bold text-[#14295A]">{user.role}</strong>, which does not
              have permission to view this portal.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
            <Link
              to={homeRoute}
              className="px-4 py-2 rounded-lg bg-[#14295A] text-[#FBF7EF] text-xs font-bold hover:bg-[#1F3D7A] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{homeLabel}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-lg border border-[#E2D3B8] bg-[#F3EADB] text-[#14295A] text-xs font-bold hover:bg-[#E2D3B8]/60 transition-colors"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Outlet role must have an assigned outlet
  if (user?.role === 'outlet' && !user?.outlet?._id && !user?.outlet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#14295A]/80 p-4">
        <div className="max-w-md w-full bg-[#FBF7EF] p-6 rounded-card border border-[#E2D3B8] shadow-2xl space-y-4 text-center">
          <div className="w-11 h-11 rounded-full bg-[#B5443A]/15 text-[#B5443A] flex items-center justify-center mx-auto border border-[#B5443A]/30">
            <Store className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#14295A] font-heading">
              No Outlet Assigned
            </h2>
            <p className="text-xs text-[#3A5BA0] leading-relaxed">
              Your outlet manager account ({user.email}) is not currently linked to a kitchen
              branch. Please ask an Operations Admin to assign an outlet.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-2">
            <Link
              to="/"
              className="px-4 py-2 rounded-lg bg-[#14295A] text-[#FBF7EF] text-xs font-bold hover:bg-[#1F3D7A]"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-lg border border-[#E2D3B8] bg-[#F3EADB] text-[#14295A] text-xs font-bold"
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
