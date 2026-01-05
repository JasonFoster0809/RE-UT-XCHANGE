import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, Bell, User as UserIcon, LogOut, PlusCircle, Search } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-green-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">
                M
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">StudentMarket</span>
            </Link>
          </div>

          <div className="hidden sm:flex sm:items-center sm:space-x-8">
            <Link to="/marketplace" className="text-gray-600 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Marketplace
            </Link>
            
            {user ? (
              <>
                <Link to="/deals" className="text-gray-600 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  My Deals
                </Link>
                {profile?.student_verification_status === 'verified' && (
                  <Link to="/create-post" className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-green-700 transition-colors shadow-sm">
                    <PlusCircle size={16} />
                    Sell
                  </Link>
                )}
                <Link to="/notifications" className="text-gray-400 hover:text-green-600 relative">
                  <Bell size={20} />
                  {/* Badge placeholder */}
                  <span className="absolute top-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white bg-red-400" />
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-green-600">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 overflow-hidden">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon size={16} />
                      )}
                    </div>
                  </button>
                  <div className="absolute right-0 w-48 mt-2 origin-top-right bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform">
                    <div className="px-4 py-3">
                      <p className="text-sm">Signed in as</p>
                      <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name || user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your Profile</Link>
                      <Link to="/my-posts" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Posts</Link>
                      <Link to="/saved" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Saved Items</Link>
                      {profile?.role === 'admin' && (
                        <Link to="/admin" className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50">Admin Panel</Link>
                      )}
                    </div>
                    <div className="py-1">
                      <button onClick={handleSignOut} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        Sign out
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link to="/login" className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium">Log in</Link>
                <Link to="/register" className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors">Sign up</Link>
              </div>
            )}
          </div>
          
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="sm:hidden bg-white border-t">
          <div className="pt-2 pb-3 space-y-1">
             <Link to="/marketplace" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-green-600 hover:bg-green-50">Marketplace</Link>
             {user && <Link to="/create-post" className="block px-3 py-2 text-base font-medium text-green-600 hover:bg-green-50">Sell Item</Link>}
          </div>
          <div className="pt-4 pb-4 border-t border-gray-200">
             {user ? (
               <div className="flex items-center px-4">
                 <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                       <UserIcon className="h-6 w-6 text-green-600" />
                    </div>
                 </div>
                 <div className="ml-3">
                   <div className="text-base font-medium text-gray-800">{profile?.full_name}</div>
                   <div className="text-sm font-medium text-gray-500">{user.email}</div>
                 </div>
                 <button onClick={handleSignOut} className="ml-auto flex-shrink-0 p-1 rounded-full text-gray-400 hover:text-gray-500">
                   <LogOut size={20} />
                 </button>
               </div>
             ) : (
                <div className="px-4 space-y-2">
                   <Link to="/login" className="block text-center w-full border border-gray-300 rounded-md px-4 py-2 text-gray-700">Log in</Link>
                   <Link to="/register" className="block text-center w-full bg-green-600 rounded-md px-4 py-2 text-white">Sign up</Link>
                </div>
             )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
