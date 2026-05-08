import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Gift as GiftIcon, 
  Camera, 
  Mail, 
  Share2, 
  ChevronLeft, 
  ChevronRight, 
  MoreVertical,
  Plus,
  ArrowRight,
  ArrowLeft,
  X,
  PlusCircle,
  Download,
  Link as LinkIcon,
  HelpCircle,
  Flower2
} from 'lucide-react';

// Pages
import Home from './pages/Home';
import CreateGift from './pages/CreateGift';
import GiftDetail from './pages/GiftDetail';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-surface overflow-x-hidden">
        {/* Navigation Bar */}
        <header className="bg-surface/80 backdrop-blur-md sticky top-0 w-full z-50 border-b border-outline-variant/30">
          <nav className="flex justify-between items-center px-4 md:px-6 py-4 max-w-7xl mx-auto w-full">
            <Link to="/" className="font-display text-2xl md:text-3xl text-primary font-extrabold tracking-tight">
              마음꽃 바구니
            </Link>
            
            <div className="hidden md:flex gap-8 items-center">
              <Link to="/" className="text-on-surface-variant hover:text-primary font-semibold transition-colors">About</Link>
              <Link to="/gallery" className="text-on-surface-variant hover:text-primary font-semibold transition-colors">Gallery</Link>
              <Link to="/my-gifts" className="text-on-surface-variant hover:text-primary font-semibold transition-colors">My Gifts</Link>
              <Link 
                to="/create" 
                className="bg-primary text-on-primary px-6 py-2 rounded-full font-bold hover:bg-primary-container active:scale-95 transition-all shadow-md"
              >
                Create
              </Link>
            </div>
            
            <button className="md:hidden text-primary">
              <MoreVertical size={24} />
            </button>
          </nav>
        </header>

        {/* Content */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<CreateGift />} />
            <Route path="/edit/:id" element={<CreateGift />} />
            <Route path="/gift/:id" element={<GiftDetail />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-surface-container-high py-12 px-6 mt-12 text-center">
          <div className="max-w-7xl mx-auto flex flex-col items-center gap-6">
            <div className="font-display text-2xl text-primary font-extrabold">마음꽃 바구니</div>
            <div className="flex gap-6 text-on-surface-variant font-medium">
              <a href="#" className="hover:text-primary hover:underline underline-offset-4 transition-all">Privacy Policy</a>
              <a href="#" className="hover:text-primary hover:underline underline-offset-4 transition-all">Terms of Service</a>
              <a href="#" className="hover:text-primary hover:underline underline-offset-4 transition-all">Contact Us</a>
            </div>
            <p className="text-on-surface-variant text-sm">© 2024 L'Amour de Mère. 소소한 마음을 전합니다.</p>
          </div>
        </footer>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-4 bg-surface-container-low/90 backdrop-blur-lg border-t border-outline-variant/30 rounded-t-3xl shadow-xl">
          <Link to="/" className="flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors">
            <Plus size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Home</span>
          </Link>
          <Link to="/create" className="flex flex-col items-center gap-1 bg-secondary-container text-on-secondary-container rounded-full px-8 py-2 shadow-md active:scale-90 transition-transform">
            <GiftIcon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Gift</span>
          </Link>
          <Link to="/my-gifts" className="flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors">
            <Heart size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Memories</span>
          </Link>
        </nav>
      </div>
    </BrowserRouter>
  );
}
