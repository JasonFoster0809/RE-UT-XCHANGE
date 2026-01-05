import React from 'react';
import { Link } from 'react-router-dom';
import { Post } from '../../types';
import { Heart, MapPin, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="group bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {post.images && post.images.length > 0 ? (
          <img 
            src={post.images[0]} 
            alt={post.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
            No Image
          </div>
        )}
        <div className="absolute top-2 right-2">
           <button className="p-2 bg-white/80 backdrop-blur-sm rounded-full text-gray-400 hover:text-red-500 transition-colors shadow-sm">
             <Heart size={18} />
           </button>
        </div>
        <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded text-xs text-white font-medium capitalize">
          {post.condition.replace('_', ' ')}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
           <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
             {post.category}
           </span>
           <span className="text-xs text-gray-400 flex items-center gap-1">
             <Clock size={12} />
             {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
           </span>
        </div>

        <Link to={`/posts/${post.id}`} className="block group-hover:text-green-600 transition-colors">
          <h3 className="text-lg font-bold text-gray-900 line-clamp-1 mb-1">{post.title}</h3>
        </Link>
        
        <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-grow">{post.description}</p>

        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-3">
             <span className="text-lg font-bold text-green-700">{formatPrice(post.price)}</span>
             {post.is_negotiable && <span className="text-xs text-gray-400 italic">Negotiable</span>}
          </div>
          
          <div className="flex items-center text-xs text-gray-500 pt-3 border-t border-gray-100">
             <MapPin size={14} className="mr-1" />
             <span className="truncate">{post.location}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
