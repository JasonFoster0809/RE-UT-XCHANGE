import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { generatePostDescription } from '../services/aiService';
import PageTransition from '../components/common/PageTransition';
import { Wand2, Loader2, UploadCloud } from 'lucide-react';

const CreatePostPage: React.FC = () => {
  const { user, isVerified } = useAuth();
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm();
  
  // Guard
  if (!user) return <div className="p-8 text-center">Please log in.</div>;
  if (!isVerified) return <div className="p-8 text-center text-red-600">You must be a verified student to post.</div>;

  const handleAI = async () => {
    const title = watch('title');
    const category = watch('category');
    if (!title || !category) return alert('Enter title and category first');
    
    setGenerating(true);
    try {
      const { description, tags } = await generatePostDescription(title, category, "Standard student condition");
      setValue('description', description);
      // Logic for tags could be added here
    } catch (e) {
      alert('AI failed. Check API Key.');
    } finally {
      setGenerating(false);
    }
  };

  const onSubmit = async (data: any) => {
    setUploading(true);
    try {
      // 1. Upload logic would go here (simplified)
      // const imageUrls = await uploadImages(files); 
      
      const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        title: data.title,
        description: data.description,
        price: parseFloat(data.price),
        category: data.category,
        condition: data.condition,
        location: data.location,
        is_negotiable: data.is_negotiable,
        status: 'pending_approval',
        specs: {}, // simplified
        tags: [],
        images: [] // placeholder
      });

      if (error) throw error;
      navigate('/my-posts');
    } catch (error) {
      console.error(error);
      alert('Failed to create post');
    } finally {
      setUploading(false);
    }
  };

  return (
    <PageTransition className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Sell an Item</h1>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input {...register('title', { required: true })} className="w-full border-gray-300 rounded-lg p-2.5 border focus:ring-green-500 focus:border-green-500" placeholder="e.g. Calculus Textbook 3rd Ed." />
              {errors.title && <span className="text-red-500 text-xs">Required</span>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select {...register('category')} className="w-full border-gray-300 rounded-lg p-2.5 border">
                <option value="books">Books</option>
                <option value="electronics">Electronics</option>
                <option value="furniture">Furniture</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Price (VND)</label>
               <input type="number" {...register('price', { required: true })} className="w-full border-gray-300 rounded-lg p-2.5 border" />
            </div>
            
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
               <select {...register('condition')} className="w-full border-gray-300 rounded-lg p-2.5 border">
                 <option value="new">New</option>
                 <option value="like_new">Like New</option>
                 <option value="good">Good</option>
                 <option value="fair">Fair</option>
               </select>
            </div>

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
               <input {...register('location', { required: true })} className="w-full border-gray-300 rounded-lg p-2.5 border" placeholder="e.g. Dorm A" />
            </div>
          </div>

          <div>
             <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <button 
                  type="button" 
                  onClick={handleAI} 
                  disabled={generating}
                  className="flex items-center gap-1 text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-md hover:bg-purple-100 transition-colors"
                >
                   {generating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                   Generate with AI
                </button>
             </div>
             <textarea {...register('description', { required: true })} rows={5} className="w-full border-gray-300 rounded-lg p-2.5 border focus:ring-green-500" />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" {...register('is_negotiable')} id="nego" className="rounded text-green-600 focus:ring-green-500" />
            <label htmlFor="nego" className="text-sm text-gray-700">Price is negotiable</label>
          </div>

          <button 
            type="submit" 
            disabled={uploading}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {uploading ? 'Publishing...' : 'Submit for Approval'}
          </button>
        </form>
      </div>
    </PageTransition>
  );
};

export default CreatePostPage;
