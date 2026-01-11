
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Navbar from './components/Navbar';
import AIChat from './components/AIChat';
import AdminDashboard from './components/AdminDashboard';
import DeliveryEstimator from './components/DeliveryEstimator';
import ItemDetailsModal from './components/ItemDetailsModal';
import TraiteurView from './components/TraiteurView';
import OrderTracking from './components/OrderTracking';
import Receipt from './components/Receipt';
import Toast, { ToastType } from './components/Toast';
import { KhadyLogo } from './components/KhadyLogo';
import { playSound } from './utils/audio';
import { Page, MenuItem, CartItem, Order, UserProfile, MenuCategory } from './types';
import { MENU_ITEMS, LOGO_VIDEO_URL, LOGO_URL, REVIEWS, ADMIN_PASSWORD } from './constants';
import { 
  User, Package, Calendar, ArrowLeft, UtensilsCrossed, Settings, LogOut, Camera, 
  ChevronRight, Search, ShoppingBag, Plus, Minus, Star, Quote, Trash2, MessageSquare, TrendingUp
} from 'lucide-react';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [splashFade, setSplashFade] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);
  const [toast, setToast] = useState<{message: string, type: ToastType} | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'Touts'>('Touts');
  const [greetingIdx, setGreetingIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => localStorage.getItem('khadys_auth') === 'true');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => localStorage.getItem('khadys_is_admin') === 'true');
  const [authData] = useState({ phone: '+227 ', password: '', name: '', email: '' });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('khadys_user_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Client VIP', phone: '', points: 0, rank: 'Silver', referralCode: 'KHADY-227-VIP'
    };
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('khadys_cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [items, setItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('khadys_menu_items');
    return saved ? JSON.parse(saved) : MENU_ITEMS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('khadys_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [showReceipt, setShowReceipt] = useState<Order | null>(null);

  const heroImages = useMemo(() => items.filter(i => i.isSpécialitéMaison).map(i => i.image), [items]);
  const incontournables = useMemo(() => items.filter(i => i.isSpécialitéMaison).slice(0, 10), [items]);

  const greetings = useMemo(() => ["Salam 👋🏾", "Bonjour 👋🏾", "Qu'est-ce que vous voulez manger ?"], []);

  useEffect(() => {
    const interval = setInterval(() => setGreetingIdx(prev => (prev + 1) % greetings.length), 3500);
    return () => clearInterval(interval);
  }, [greetings]);

  useEffect(() => {
    localStorage.setItem('khadys_menu_items', JSON.stringify(items));
    localStorage.setItem('khadys_user_profile', JSON.stringify(user));
    localStorage.setItem('khadys_cart', JSON.stringify(cart));
    localStorage.setItem('khadys_orders', JSON.stringify(orders));
    localStorage.setItem('khadys_auth', isAuthenticated.toString());
    localStorage.setItem('khadys_is_admin', isAdmin.toString());
  }, [items, user, cart, orders, isAuthenticated, isAdmin]);

  useEffect(() => {
    if (currentPage === Page.HOME && heroImages.length > 0) {
      const interval = setInterval(() => setHeroIndex(prev => (prev + 1) % heroImages.length), 4000);
      return () => clearInterval(interval);
    }
  }, [currentPage, heroImages]);

  useEffect(() => {
    if (showSplash) {
      const timer = setTimeout(() => { 
        setSplashFade(true); 
        setTimeout(() => setShowSplash(false), 800); 
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  const showNotification = (message: string, type: ToastType = 'success') => setToast({ message, type });

  const exitSplash = () => {
    setSplashFade(true);
    setTimeout(() => setShowSplash(false), 800);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (showSplash) {
    return (
      <div className={`fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center transition-opacity duration-1000 ${splashFade ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
          <video 
            ref={videoRef} autoPlay muted playsInline 
            onCanPlay={() => setVideoLoaded(true)} onEnded={exitSplash} 
            className={`w-full h-full object-cover transition-opacity duration-1000 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
          >
            <source src={LOGO_VIDEO_URL} type="video/mp4" />
          </video>
          <button onClick={exitSplash} className="absolute bottom-12 px-8 py-4 bg-brand-brown text-brand-gold rounded-full font-black uppercase italic text-[10px] tracking-[0.2em] flex items-center gap-3 shadow-2xl active:scale-95 transition-all">
            Entrer chez Khady's <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-light flex flex-col items-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      
      {activeOrder && (
        <div className="fixed inset-0 z-[120] bg-brand-light overflow-y-auto p-6 animate-fade-in">
          <header className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black italic uppercase text-brand-brown">Suivi Commande</h2>
            <button onClick={() => setActiveOrder(null)} className="p-3 bg-white rounded-2xl shadow-sm"><ArrowLeft size={20}/></button>
          </header>
          <OrderTracking order={activeOrder} onComplete={() => {}} />
          <button onClick={() => { setShowReceipt(activeOrder); setActiveOrder(null); }} className="w-full mt-8 bg-brand-brown text-brand-gold py-5 rounded-3xl font-black uppercase shadow-xl italic">Voir le Ticket</button>
        </div>
      )}
      
      {showReceipt && <Receipt order={showReceipt} onClose={() => setShowReceipt(null)} />}

      <main className={`flex-1 w-full max-lg bg-brand-light min-h-screen ${currentPage !== Page.ADMIN ? 'pb-32' : ''}`}>
        {currentPage === Page.HOME && (
          <div className="animate-fade-in">
            <header className="flex justify-between items-center p-6 bg-white sticky top-0 z-40 shadow-sm">
              <KhadyLogo />
              <div className="flex items-center gap-2">
                <div className="text-right pr-1">
                   <p key={greetingIdx} className="text-[10px] font-black uppercase italic text-brand-brown animate-fade-in leading-tight">
                      {greetings[greetingIdx]}
                   </p>
                </div>
                <button onClick={() => setCurrentPage(Page.COMPTE)} className="w-10 h-10 rounded-2xl bg-brand-brown/5 flex items-center justify-center overflow-hidden border border-brand-orange/20">
                   {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <User size={16} className="text-brand-brown/60" />}
                </button>
              </div>
            </header>

            <div className="bg-brand-brown py-3 overflow-hidden whitespace-nowrap">
              <div className="animate-marquee inline-block text-[10px] font-black uppercase italic text-brand-gold tracking-[0.2em]">
                 ✨ BUFFET ROYAL DISPONIBLE ! 🍛 LIVRAISON EXPRESS BILLO ! 🏍️ LE GOÛT DE NIAMEY EN UN CLIC ! &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </div>
            </div>

            <section className="px-6 mt-6">
              <div className="relative aspect-[16/10] rounded-[2.5rem] overflow-hidden shadow-2xl bg-brand-brown cursor-pointer" onClick={() => setCurrentPage(Page.MENU)}>
                {heroImages.map((img, idx) => (
                  <img key={idx} src={img} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${heroIndex === idx ? 'opacity-60' : 'opacity-0'}`} />
                ))}
                <div className="absolute bottom-10 left-10 z-10">
                   <h3 className="text-4xl font-black italic uppercase leading-none tracking-tighter text-white drop-shadow-2xl">LE GOÛT DE <br/> L'AFRIQUE</h3>
                </div>
              </div>
            </section>

            <nav className="grid grid-cols-2 gap-4 px-6 mt-8">
              <button onClick={() => setCurrentPage(Page.MENU)} className="bg-brand-brown h-44 rounded-[3rem] text-brand-gold flex flex-col items-center justify-center gap-4 shadow-xl active:scale-95 transition-transform">
                <div className="bg-brand-gold/10 p-5 rounded-full border border-brand-gold/20"><UtensilsCrossed size={40} /></div>
                <span className="font-black text-[12px] uppercase italic tracking-widest">La Carte</span>
              </button>
              <div className="grid grid-rows-3 gap-4">
                <button onClick={() => setCurrentPage(Page.PACKS)} className="bg-brand-gold text-brand-brown rounded-2xl flex items-center justify-center gap-3 font-black text-[9px] uppercase italic shadow-lg active:scale-95 transition-transform"><Package size={16} /> Pack-Buffet</button>
                <button onClick={() => setCurrentPage(Page.BOX)} className="bg-brand-orange text-white rounded-2xl flex items-center justify-center gap-3 font-black text-[9px] uppercase italic shadow-lg active:scale-95 transition-transform"><Package size={16} /> Box Sauce</button>
                <button onClick={() => setCurrentPage(Page.TRAITEUR)} className="bg-white border-2 border-brand-brown/5 rounded-2xl flex items-center justify-center gap-3 font-black text-[9px] uppercase italic active:scale-95 transition-transform"><Calendar size={16} /> Event/Devis</button>
              </div>
            </nav>

            <section className="mt-12 overflow-hidden">
               <div className="flex gap-6 animate-infinite-scroll px-6">
                  {incontournables.map((item, idx) => (
                    <div key={idx} onClick={() => setSelectedItem(item)} className="flex-shrink-0 w-72 bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-50 p-4">
                       <img src={item.image} className="w-full h-44 rounded-[2rem] object-cover mb-4" />
                       <h4 className="font-black italic uppercase text-[11px] text-brand-brown mb-2">{item.name}</h4>
                       <span className="font-black text-brand-orange text-sm">{item.price} F</span>
                    </div>
                  ))}
               </div>
            </section>
          </div>
        )}

        {currentPage === Page.MENU && (
          <div className="animate-fade-in p-6">
            <header className="flex items-center gap-4 mb-8">
               <button onClick={() => setCurrentPage(Page.HOME)} className="p-3 bg-white rounded-2xl shadow-sm"><ArrowLeft size={20}/></button>
               <input type="text" placeholder="Rechercher..." className="flex-1 bg-white p-4 rounded-2xl shadow-sm text-xs font-bold outline-none" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </header>
            <div className="grid grid-cols-1 gap-6">
               {items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase())).map(item => (
                 <div key={item.id} onClick={() => setSelectedItem(item)} className="bg-white p-4 rounded-[2.5rem] flex gap-4 shadow-sm active:scale-95 transition-all">
                    <img src={item.image} className="w-24 h-24 rounded-[1.8rem] object-cover" />
                    <div className="flex-1 flex flex-col justify-center">
                       <h4 className="font-black text-xs uppercase italic text-brand-brown mb-1">{item.name}</h4>
                       <p className="font-black text-brand-orange text-sm">{item.price} F</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {currentPage === Page.TRAITEUR && <TraiteurView />}

        {currentPage === Page.COMPTE && (
          <div className="min-h-screen animate-fade-in p-6">
            <header className="flex items-center justify-between mb-8">
               <button onClick={() => setCurrentPage(Page.HOME)} className="p-3 bg-brand-brown/5 rounded-2xl"><ArrowLeft size={20}/></button>
               <h2 className="text-xl font-black italic uppercase text-brand-brown">Compte VIP</h2>
            </header>
            <div className="bg-brand-brown p-8 rounded-[3rem] text-white">
              <h3 className="text-2xl font-black italic text-brand-gold">{user.name}</h3>
              <p className="text-[10px] font-black uppercase text-white/40">Membre Silver Club</p>
            </div>
            {isAdmin && <button onClick={() => setCurrentPage(Page.ADMIN)} className="w-full mt-6 bg-brand-orange py-4 rounded-2xl font-black text-white uppercase italic">Dashboard Admin</button>}
          </div>
        )}

        {currentPage === Page.ADMIN && (
          <AdminDashboard items={items} setItems={setItems} orders={orders} setOrders={setOrders} reviews={[]} setReviews={() => {}} onExit={() => setCurrentPage(Page.COMPTE)} />
        )}
      </main>
      
      {currentPage !== Page.ADMIN && <Navbar currentPage={currentPage} setPage={setCurrentPage} cartCount={cart.length} />}
      <AIChat />
      <ItemDetailsModal 
        item={selectedItem} 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)} 
        onAddToCart={(item: MenuItem, qty: number, instr: string) => {
          setCart(prev => [...prev, { ...item, quantity: qty, instructions: instr }]);
          showNotification(`${item.name} ajouté !`);
        }} 
      />
    </div>
  );
};

export default App;
