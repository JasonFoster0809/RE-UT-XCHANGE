import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const VerifiedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isVerified, loading, profile } = useAuth();

  if (loading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-green-600" size={40} /></div>;
  }

  if (!isVerified) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
         <div className="text-center max-w-lg">
           <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
             <ShieldAlert size={32} />
           </div>
           <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Required</h2>
           <p className="text-gray-600 mb-6">
             You need to verify your student status to access this feature.
             Current status: <span className="font-semibold capitalize">{profile?.student_verification_status || 'unverified'}</span>
           </p>
           <Link to="/verification" className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors">
             Go to Verification
           </Link>
         </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default VerifiedRoute;
