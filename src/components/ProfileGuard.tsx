import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';

interface ProfileGuardProps {
  children: React.ReactNode;
}

/** Dealers must finish their shop profile before using the dashboard. */
const ProfileGuard: React.FC<ProfileGuardProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { isProfileComplete, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="h-20 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-200" />
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  if (user?.role === 'contractor') {
    return <>{children}</>;
  }

  if (!isProfileComplete) {
    return <Navigate to="/dealer/profile" replace />;
  }

  return <>{children}</>;
};

export default ProfileGuard;
