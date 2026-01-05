import React, { useEffect, useState } from 'react';
import PageTransition from '../components/common/PageTransition';
import PostCard from '../components/posts/PostCard';
import { supabase } from '../lib/supabaseClient';
import { Post } from '../types';
import { Search, Filter } from 'lucide-react';

const MarketplacePage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchPosts();
    
    // Realtime subscription for new posts
    const channel = supabase
      .channel('public:posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts', filter: 'status=eq.approved' }, (payload) => {
        setPosts((prev) => [payload.new as Post, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [category]);

  const fetchPosts = async () => {
    setLoading(true);
    let query = supabase
      .from('posts')
      .select('*, profiles!user_id(full_name, avatar_url)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (category !== 'all') {
      query = query.eq('category', category);
    }
    
    if (searchTerm) {
      query = query.ilike('title', `%${searchTerm}%`);
    }

    const { data, error } = await query;
    if (!error && data) {
      setPosts(data as unknown as Post[]);
    }
    setLoading(false);
  };

  const categories = ['All', 'Books', 'Electronics', 'Furniture', 'Clothing', 'Stationery', 'Other'];

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Marketplace</h1>
          <p className="text-gray-500 mt-1">Find the best deals from other students.</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-grow md:w-64">
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchPosts()}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
          <button onClick={fetchPosts} className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
            <Filter size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
        {categories.map((c) => (
           <button
             key={c}
             onClick={() => setCategory(c.toLowerCase())}
             className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
               category === c.toLowerCase() 
                 ? 'bg-green-600 text-white shadow-md' 
                 : 'bg-white text-gray-600 hover:bg-green-50 border border-gray-200'
             }`}
           >
             {c}
           </button>
        ))}
      </div>

      {loading ? (
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           {[...Array(8)].map((_, i) => (
             <div key={i} className="h-80 bg-gray-100 rounded-xl animate-pulse" />
           ))}
         </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
           <p className="text-gray-500 text-lg">No items found.</p>
           <button onClick={() => {setCategory('all'); setSearchTerm('');}} className="text-green-600 font-medium mt-2 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </PageTransition>
  );
};

export default MarketplacePage;
