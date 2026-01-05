import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { ChatConversation, ChatMessage } from '../types';
import PageTransition from '../components/common/PageTransition';
import { Send, User } from 'lucide-react';

const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  useEffect(() => {
    if (!activeConvId) return;
    
    fetchMessages(activeConvId);
    
    const channel = supabase
      .channel(`chat:${activeConvId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `conversation_id=eq.${activeConvId}` }, (payload) => {
         setMessages(prev => [...prev, payload.new as ChatMessage]);
         scrollToBottom();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activeConvId]);

  const fetchConversations = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('chat_conversations')
      .select('*, post:posts(title, images), buyer:profiles!buyer_id(full_name, avatar_url), seller:profiles!seller_id(full_name, avatar_url)')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('updated_at', { ascending: false });

    if (data) {
       const formatted = data.map((c: any) => ({
          ...c,
          other_user: c.buyer_id === user.id ? c.seller : c.buyer
       }));
       setConversations(formatted);
    }
  };

  const fetchMessages = async (convId: string) => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });
    if (data) {
       setMessages(data as ChatMessage[]);
       scrollToBottom();
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || !user || !newMessage.trim()) return;

    await supabase.from('chat_messages').insert({
       conversation_id: activeConvId,
       sender_id: user.id,
       content: newMessage
    });
    
    // Update conversation timestamp
    await supabase.from('chat_conversations').update({ updated_at: new Date().toISOString() }).eq('id', activeConvId);

    setNewMessage('');
  };

  const scrollToBottom = () => {
    setTimeout(() => {
       messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  if (!user) return <div>Please login</div>;

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 py-8 h-[calc(100vh-64px)]">
       <div className="grid grid-cols-1 md:grid-cols-3 h-full gap-6 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Sidebar */}
          <div className="border-r border-gray-100 flex flex-col">
             <div className="p-4 border-b border-gray-100 font-bold text-lg">Messages</div>
             <div className="flex-1 overflow-y-auto">
                {conversations.map(conv => (
                   <div 
                      key={conv.id} 
                      onClick={() => setActiveConvId(conv.id)}
                      className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-green-50 transition-colors ${activeConvId === conv.id ? 'bg-green-50' : ''}`}
                   >
                      <div className="flex gap-3">
                         <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                            <img src={conv.other_user?.avatar_url || ''} className="w-full h-full object-cover" />
                         </div>
                         <div className="min-w-0">
                            <div className="font-semibold text-sm text-gray-900 truncate">{conv.other_user?.full_name}</div>
                            <div className="text-xs text-gray-500 truncate">{conv.post?.title}</div>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>

          {/* Chat Room */}
          <div className="col-span-2 flex flex-col h-full bg-gray-50">
             {activeConvId ? (
               <>
                 <div className="p-4 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm z-10">
                    <span className="font-bold text-gray-800">
                       {conversations.find(c => c.id === activeConvId)?.other_user?.full_name}
                    </span>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.map(msg => {
                       const isMe = msg.sender_id === user.id;
                       return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${isMe ? 'bg-green-600 text-white rounded-tr-none' : 'bg-white text-gray-800 shadow-sm rounded-tl-none'}`}>
                                {msg.content}
                             </div>
                          </div>
                       );
                    })}
                    <div ref={messagesEndRef} />
                 </div>

                 <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
                    <input 
                       className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:ring-green-500 focus:border-green-500 outline-none"
                       placeholder="Type a message..."
                       value={newMessage}
                       onChange={e => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors">
                       <Send size={20} />
                    </button>
                 </form>
               </>
             ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                   <MessageCircle size={48} className="mb-2 opacity-50" />
                   <p>Select a conversation to start chatting</p>
                </div>
             )}
          </div>
       </div>
    </PageTransition>
  );
};

export default ChatPage;
