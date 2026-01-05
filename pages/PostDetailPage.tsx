import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Post, Comment, Profile } from '../types';
import { useAuth } from '../contexts/AuthContext';
import PageTransition from '../components/common/PageTransition';
import { MapPin, Tag, Clock, Heart, MessageCircle, DollarSign, ShieldCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isVerified } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    fetchComments();
    
    // Realtime Comments
    const channel = supabase
      .channel(`public:comments:${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments', filter: `post_id=eq.${id}` }, (payload) => {
        // Fetch full comment with profile
        fetchSingleComment(payload.new.id);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id]);

  const fetchPost = async () => {
    if (!id) return;
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles!user_id(*)')
      .eq('id', id)
      .single();
    if (!error) setPost(data as Post);
    setLoading(false);
  };

  const fetchComments = async () => {
    if (!id) return;
    const { data } = await supabase
      .from('comments')
      .select('*, profiles!user_id(full_name, avatar_url)')
      .eq('post_id', id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: true });
    if (data) setComments(data as unknown as Comment[]);
  };

  const fetchSingleComment = async (commentId: string) => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles!user_id(full_name, avatar_url)')
      .eq('id', commentId)
      .single();
    if (data) setComments((prev) => [...prev, data as unknown as Comment]);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    await supabase.from('comments').insert({
      post_id: id,
      user_id: user.id,
      content: newComment,
    });
    setNewComment('');
  };

  const handleStartChat = async () => {
    if (!user || !post) return;
    
    // Check existing conversation
    const { data: existing } = await supabase
      .from('chat_conversations')
      .select('id')
      .eq('post_id', post.id)
      .eq('buyer_id', user.id)
      .eq('seller_id', post.user_id)
      .maybeSingle();

    if (existing) {
      navigate('/chat');
    } else {
      const { error } = await supabase.from('chat_conversations').insert({
        post_id: post.id,
        buyer_id: user.id,
        seller_id: post.user_id
      });
      if (!error) navigate('/chat');
    }
  };

  const handleSave = async () => {
    if(!user || !post) return;
    await supabase.from('saved_posts').insert({ user_id: user.id, post_id: post.id });
    alert('Post saved!');
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!post) return <div className="p-10 text-center">Post not found.</div>;

  const isOwner = user?.id === post.user_id;

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left: Images & Content */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
           <div className="aspect-video bg-gray-100 relative">
             {post.images && post.images.length > 0 ? (
                <img src={post.images[0]} alt={post.title} className="w-full h-full object-contain" />
             ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
             )}
           </div>
           <div className="p-6">
             <div className="flex justify-between items-start mb-4">
                <div>
                   <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
                   <div className="flex items-center gap-4 text-gray-500 text-sm mt-2">
                      <span className="flex items-center gap-1"><MapPin size={14}/> {post.location}</span>
                      <span className="flex items-center gap-1"><Clock size={14}/> {formatDistanceToNow(new Date(post.created_at))} ago</span>
                   </div>
                </div>
                <div className="text-right">
                   <div className="text-2xl font-bold text-green-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(post.price)}
                   </div>
                   {post.is_negotiable && <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">Negotiable</span>}
                </div>
             </div>

             <div className="prose max-w-none text-gray-700 mb-6">
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="whitespace-pre-line">{post.description}</p>
             </div>

             {/* Specs */}
             {post.specs && Object.keys(post.specs).length > 0 && (
               <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Specifications</h3>
                  <div className="grid grid-cols-2 gap-4">
                     {Object.entries(post.specs).map(([key, value]) => (
                        <div key={key} className="bg-gray-50 p-3 rounded-lg">
                           <span className="block text-xs text-gray-500 uppercase font-medium">{key}</span>
                           <span className="block text-sm font-medium text-gray-900">{value as string}</span>
                        </div>
                     ))}
                  </div>
               </div>
             )}
             
             {/* Tags */}
             {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                   {post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm flex items-center gap-1">
                         <Tag size={12} /> {tag}
                      </span>
                   ))}
                </div>
             )}
           </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
           <h3 className="text-lg font-bold mb-4">Comments ({comments.length})</h3>
           <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
              {comments.map(comment => (
                 <div key={comment.id} className="flex gap-3">
                    <img src={comment.profiles?.avatar_url || ''} className="w-8 h-8 rounded-full" />
                    <div className="bg-gray-50 p-3 rounded-lg flex-1">
                       <div className="flex justify-between items-baseline mb-1">
                          <span className="font-semibold text-sm">{comment.profiles?.full_name}</span>
                          <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(comment.created_at))}</span>
                       </div>
                       <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                 </div>
              ))}
           </div>
           
           {isVerified ? (
             <form onSubmit={handleCommentSubmit} className="flex gap-2">
                <input 
                   type="text" 
                   value={newComment} 
                   onChange={(e) => setNewComment(e.target.value)}
                   className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-green-500 focus:border-green-500"
                   placeholder="Ask a question..."
                />
                <button type="submit" className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800">Post</button>
             </form>
           ) : (
             <p className="text-sm text-gray-500 text-center">Verify your student account to comment.</p>
           )}
        </div>
      </div>

      {/* Right: Seller Info & Actions */}
      <div className="space-y-6">
         <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-gray-500 text-sm font-medium mb-4 uppercase tracking-wide">Seller Information</h3>
            <div className="flex items-center gap-3 mb-6">
               <div className="w-12 h-12 bg-green-100 rounded-full overflow-hidden">
                  <img src={post.profiles?.avatar_url || ''} className="w-full h-full object-cover" />
               </div>
               <div>
                  <div className="font-bold text-gray-900">{post.profiles?.full_name}</div>
                  {post.profiles?.student_verification_status === 'verified' && (
                     <div className="text-xs text-green-600 flex items-center gap-1">
                        <ShieldCheck size={12} /> Verified Student
                     </div>
                  )}
               </div>
            </div>

            <div className="space-y-3">
               {!isOwner && (
                 <>
                   <button 
                     onClick={handleStartChat}
                     disabled={!isVerified}
                     className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                   >
                      <MessageCircle size={20} /> Chat with Seller
                   </button>
                   <button 
                     onClick={handleSave}
                     className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                   >
                      <Heart size={20} /> Save Item
                   </button>
                 </>
               )}
               {isOwner && (
                  <button onClick={() => navigate(`/edit-post/${post.id}`)} className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200">
                     Edit Post
                  </button>
               )}
            </div>
         </div>
      </div>
    </PageTransition>
  );
};

export default PostDetailPage;
