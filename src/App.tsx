import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import BottomNav from './components/BottomNav';
import TicketCard from './components/TicketCard';
import StoryCircle from './components/StoryCircle';
import CitySelector from './components/CitySelector';
import UploadModal from './components/UploadModal';
import ChatWindow from './components/ChatWindow';
import SplashScreen from './components/SplashScreen';
import StoryViewer from './components/StoryViewer';
import { Ticket, ChatSummary } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, MessageCircle, Star } from 'lucide-react';

export default function App() {
  const { user, loading, updateCity } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stories, setStories] = useState<Ticket[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<Ticket | null>(null);
  const [activeChat, setActiveChat] = useState<{ ticketId: string; partnerName: string; partnerId: string } | null>(null);
  const [chatList, setChatList] = useState<ChatSummary[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user?.city) {
      fetchTickets();
    }
  }, [user?.city]);

  useEffect(() => {
    if (activeTab === 'chat' && user) {
      fetchChatList();
    }
  }, [activeTab, user]);

  const fetchTickets = async () => {
    const [postsRes, storiesRes] = await Promise.all([
      fetch(`/api/tickets?city=${user?.city}&type=post`),
      fetch(`/api/tickets?city=${user?.city}&type=story`)
    ]);
    setTickets(await postsRes.json());
    setStories(await storiesRes.json());
  };

  const fetchChatList = async () => {
    const res = await fetch('/api/chats', {
      headers: { 'x-user-id': user?.id || '' }
    });
    setChatList(await res.json());
  };

  const handleUpload = async (data: any) => {
    await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, uploader_id: user?.id })
    });
    setIsUploadOpen(false);
    fetchTickets();
    setActiveTab('home');
  };

  const handleClaim = async (ticket: Ticket) => {
    if (!confirm(`Are you sure you want to claim the ticket for ${ticket.movie_name}?`)) return;

    const res = await fetch(`/api/tickets/${ticket.id}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claimer_id: user?.id })
    });
    
    if (res.ok) {
      const data = await res.json();
      fetchTickets();
      setActiveChat({
        ticketId: ticket.id,
        partnerName: ticket.uploader_name,
        partnerId: data.uploader_id
      });
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      <AnimatePresence>
        {showSplash && <SplashScreen key="splash" />}
      </AnimatePresence>

      {!user?.city ? (
        <CitySelector onSelect={updateCity} />
      ) : (
        <div className="pb-24">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 space-y-8"
              >
                {/* Header */}
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black tracking-tighter">TICKET <span className="text-white bg-black px-1.5 py-0.5 rounded">SWAP</span></h2>
                    <button onClick={() => updateCity('')} className="text-[10px] font-bold text-black/40 uppercase tracking-widest flex items-center gap-1 mt-1">
                      {user.city} • Change
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button className="p-2.5 rounded-full bg-black/5 hover:bg-black/10 transition-colors">
                      <Bell size={20} />
                    </button>
                  </div>
                </div>

                {/* Stories */}
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30">Stories</h3>
                  <div className="flex gap-4 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
                    {stories.length > 0 ? (
                      stories.map(story => (
                        <StoryCircle key={story.id} ticket={story} onClick={(s) => setActiveStory(s)} />
                      ))
                    ) : (
                      <div className="text-[10px] text-black/20 font-bold uppercase tracking-widest py-4">No stories in {user.city} yet.</div>
                    )}
                  </div>
                </div>

                {/* Posts */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30">Available Tickets</h3>
                    <button className="text-[10px] font-black text-black uppercase tracking-widest border-b-2 border-black">See All</button>
                  </div>
                  <div className="grid grid-cols-1 gap-6">
                    {tickets.length > 0 ? (
                      tickets.map(ticket => (
                        <TicketCard 
                          key={ticket.id} 
                          ticket={ticket} 
                          onClaim={handleClaim}
                          onChat={(t) => setActiveChat({ ticketId: t.id, partnerName: t.uploader_name, partnerId: t.uploader_id })}
                        />
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-black/10 gap-4">
                        <Search size={48} strokeWidth={1} />
                        <p className="text-sm font-bold uppercase tracking-widest">No tickets found</p>
                        <button onClick={() => setIsUploadOpen(true)} className="text-[10px] font-black text-black uppercase tracking-widest border-2 border-black px-6 py-3 rounded-full hover:bg-black hover:text-white transition-all">
                          Be the first to post
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 space-y-6"
              >
                <h2 className="text-3xl font-black tracking-tighter">MESSAGES</h2>
                <div className="space-y-3">
                  {chatList.length > 0 ? (
                    chatList.map(chat => (
                      <button
                        key={chat.ticket_id}
                        onClick={() => setActiveChat({ ticketId: chat.ticket_id, partnerName: chat.partner_name, partnerId: '' })}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-black/5 border border-black/5 active:scale-[0.98] transition-all"
                      >
                        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-black/10">
                          <img src={chat.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 text-left">
                          <h4 className="font-bold">{chat.partner_name}</h4>
                          <p className="text-xs text-black/40 truncate">{chat.movie_name} • {chat.theatre}</p>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-black" />
                      </button>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-black/10 gap-4">
                      <MessageCircle size={48} strokeWidth={1} />
                      <p className="text-sm font-bold uppercase tracking-widest">No conversations</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-6 space-y-8"
              >
                <div className="flex flex-col items-center gap-4 pt-8">
                  <div className="w-24 h-24 rounded-full p-1 bg-black">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                      <span className="text-3xl font-black text-black">{user.name[0]}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <h2 className="text-2xl font-black tracking-tighter">{user.name}</h2>
                    <p className="text-[10px] text-black/40 font-black uppercase tracking-[0.2em]">{user.city}</p>
                  </div>
                  <div className="flex gap-10">
                    <div className="text-center">
                      <div className="text-xl font-black">0</div>
                      <div className="text-[10px] text-black/40 font-black uppercase tracking-widest">Shared</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-black">0</div>
                      <div className="text-[10px] text-black/40 font-black uppercase tracking-widest">Claimed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-black flex items-center gap-1">5.0 <Star size={14} className="fill-black text-black" /></div>
                      <div className="text-[10px] text-black/40 font-black uppercase tracking-widest">Rating</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30">Settings</h3>
                  <div className="space-y-2">
                    <button onClick={() => updateCity('')} className="w-full p-5 rounded-2xl bg-black/5 border border-black/5 text-left font-bold hover:bg-black/10 transition-colors">Change City</button>
                    <button className="w-full p-5 rounded-2xl bg-black/5 border border-black/5 text-left font-bold hover:bg-black/10 transition-colors">Edit Profile</button>
                    <button className="w-full p-5 rounded-2xl bg-black/5 border border-black/5 text-left font-bold text-red-500 hover:bg-red-50 transition-colors">Logout</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <BottomNav 
            activeTab={activeTab} 
            onTabChange={(tab) => {
              if (tab === 'upload') setIsUploadOpen(true);
              else setActiveTab(tab);
            }} 
          />
        </div>
      )}

      <UploadModal 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onUpload={handleUpload}
        city={user?.city || ''}
      />

      <AnimatePresence>
        {activeStory && (
          <StoryViewer 
            story={activeStory} 
            onClose={() => setActiveStory(null)} 
            onClaim={handleClaim} 
          />
        )}
      </AnimatePresence>

      {activeChat && (
        <ChatWindow
          user={user}
          ticketId={activeChat.ticketId}
          partnerName={activeChat.partnerName}
          partnerId={activeChat.partnerId}
          onBack={() => setActiveChat(null)}
        />
      )}
    </div>
  );
}
