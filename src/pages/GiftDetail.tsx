import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Share2,
  Download,
  Link as LinkIcon,
  Edit3,
  Sparkles,
  Mail,
  Flower2,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Gift, Letter, Memory } from '../types';

const PHOTO_PLACEMENTS = [
  { posClass: 'top-[22%] left-[25%]', rotation: -6,  sizeClass: 'w-20 md:w-28' },
  { posClass: 'top-[35%] right-[20%]', rotation: 12,  sizeClass: 'w-24 md:w-32' },
  { posClass: 'top-[55%] left-[20%]',  rotation: -12, sizeClass: 'w-20 md:w-28' },
  { posClass: 'top-[50%] right-[35%]', rotation: 3,   sizeClass: 'w-20 md:w-26' },
];

export default function GiftDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isRecipient = searchParams.get('receive') === 'true';

  const [gift, setGift] = useState<Gift | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [letterIdx, setLetterIdx] = useState(0);
  const [photoModalIdx, setPhotoModalIdx] = useState<number | null>(null);

  const shareUrl = `${window.location.origin}/gift/${id}?receive=true`;

  useEffect(() => {
    if (!id || !supabase) {
      setError(!supabase ? 'Supabase 설정이 필요합니다.' : '잘못된 링크입니다.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const [giftRes, memoriesRes, lettersRes] = await Promise.all([
          supabase.from('gifts').select('*').eq('id', id).single(),
          supabase.from('memories').select('*').eq('gift_id', id).order('created_at'),
          supabase.from('letters').select('*').eq('gift_id', id).order('created_at'),
        ]);

        if (giftRes.error) throw giftRes.error;
        setGift(giftRes.data);
        setMemories(memoriesRes.data ?? []);
        setLetters(lettersRes.data ?? []);
      } catch (err) {
        console.error(err);
        setError('선물을 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable
    }
    setShowShareModal(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-on-surface-variant">
        <Loader2 size={40} className="animate-spin text-primary" />
        <p className="font-bold text-sm tracking-widest uppercase">선물을 불러오는 중...</p>
      </div>
    );
  }

  if (error || !gift) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-6">
        <Flower2 size={56} className="text-primary/30" />
        <p className="font-display text-2xl font-extrabold text-on-surface">
          {error || '선물을 찾을 수 없어요'}
        </p>
        <button
          onClick={() => navigate('/')}
          className="bg-primary text-on-primary px-8 py-4 rounded-full font-bold kawaii-shadow"
        >
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  const visibleMemories = memories.slice(0, 4);
  const currentLetter = letters[letterIdx];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col items-center gap-12">

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className={`inline-flex items-center justify-center bg-secondary-container text-on-secondary-container w-20 h-20 rounded-full mb-6 shadow-xl ${isRecipient ? 'animate-bounce' : 'animate-float'}`}>
          <Heart size={40} fill="currentColor" />
        </div>
        <h2 className="font-display text-4xl font-extrabold text-on-surface mb-2">
          {isRecipient ? '당신을 위한 선물이 도착했어요 💌' : '마음을 담은 선물이 완성되었어요!'}
        </h2>
        <p className="text-on-surface-variant text-lg">
          {isRecipient ? '소중한 분이 따뜻한 마음을 전해주셨어요.' : '소중한 분께 따뜻한 진심을 전해보세요.'}
        </p>

        {/* Touch hint */}
        {visibleMemories.length > 0 && (
          <div className="inline-flex items-center gap-2 bg-primary/10 px-5 py-2.5 rounded-full border border-primary/20 mt-4">
            <span className="text-primary text-lg">👆</span>
            <p className="text-primary font-bold text-sm">꽃 사이의 소중한 추억들을 터치해보세요!</p>
          </div>
        )}
      </motion.div>

      {/* Gift Basket with Polaroid Photos */}
      <div className="relative w-full max-w-2xl mx-auto aspect-square">
        {/* Glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-secondary-container/30 via-transparent to-primary/10 blur-3xl rounded-full opacity-70" />

        <div className="relative z-10 w-full h-full">
          <motion.img
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAE52kTT3vRe3Ju1JncbuxLVvTiJDeTK9IJqJW1u4PxJiu2-Fj4h6UxOk4Rwb5LSkk3P6Lt7cVrXhYKfPJqRV4OSaH5UcNDzzKfuCjuqucKEiu0QCbIlcSX5kjMwlZWTa8cXrpoAikoNFMBTfgIdLdlt0y1jZbZZgAxDcTFU2CCYGc0ifqniKaQ4HE1UULA1SMRgf5w1wswWE_MeK55wxfBdxYBQBEWpIpApNv4jQwSKZdk1JdB9NNuda9CluqUEtgMjxSR2llMbRI"
            alt="Carnation Gift Basket"
            className="w-full h-full object-contain filter drop-shadow-[0_35px_35px_rgba(182,14,61,0.25)]"
          />

          {/* Polaroid Photos scattered on basket */}
          {visibleMemories.map((memory, i) => {
            const p = PHOTO_PLACEMENTS[i];
            return (
              <motion.div
                key={memory.id}
                className={`absolute ${p.posClass} ${p.sizeClass} z-30 cursor-pointer`}
                style={{ rotate: p.rotation }}
                whileHover={{ scale: 1.14, rotate: 0, zIndex: 50 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                onClick={() => setPhotoModalIdx(i)}
              >
                <div
                  className="bg-white p-1.5 pb-7 rounded-sm"
                  style={{ boxShadow: '0 6px 18px rgba(0,0,0,0.18)' }}
                >
                  <img
                    src={memory.image_url}
                    className="w-full aspect-square object-cover"
                    alt={`추억 ${i + 1}`}
                  />
                  {memory.caption && (
                    <p className="text-[8px] text-center text-on-surface-variant mt-1.5 truncate px-0.5 font-sans leading-tight">
                      {memory.caption}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Photo Full-screen Modal */}
      <AnimatePresence>
        {photoModalIdx !== null && visibleMemories[photoModalIdx] && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPhotoModalIdx(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              key={photoModalIdx}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="relative z-10 w-full max-w-sm"
            >
              {/* Polaroid card */}
              <div className="bg-white p-3 pb-12 rounded-sm mx-auto" style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.35)' }}>
                <div className="relative">
                  <img
                    src={visibleMemories[photoModalIdx].image_url}
                    className="w-full aspect-square object-cover"
                    alt="추억"
                  />
                  <button
                    onClick={() => setPhotoModalIdx(null)}
                    className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-md"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="text-center mt-3 px-2">
                  {visibleMemories[photoModalIdx].caption && (
                    <p className="text-sm text-on-surface font-medium leading-snug">
                      {visibleMemories[photoModalIdx].caption}
                    </p>
                  )}
                  <p className="text-[10px] text-on-surface-variant mt-1.5 font-bold uppercase tracking-widest">
                    추억 {photoModalIdx + 1} / {visibleMemories.length}
                  </p>
                </div>
              </div>

              {/* Navigation row */}
              <div className="flex items-center justify-between mt-5 px-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setPhotoModalIdx(prev => Math.max(0, (prev ?? 0) - 1)); }}
                  disabled={photoModalIdx === 0}
                  className="bg-white/90 text-on-surface p-3 rounded-full shadow-lg disabled:opacity-30 transition-opacity active:scale-90"
                >
                  <ChevronLeft size={22} />
                </button>

                {/* Dot indicators */}
                <div className="flex gap-2 items-center">
                  {visibleMemories.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setPhotoModalIdx(idx); }}
                      className={`rounded-full transition-all duration-300 ${idx === photoModalIdx ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`}
                    />
                  ))}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); setPhotoModalIdx(prev => Math.min(visibleMemories.length - 1, (prev ?? 0) + 1)); }}
                  disabled={photoModalIdx === visibleMemories.length - 1}
                  className="bg-white/90 text-on-surface p-3 rounded-full shadow-lg disabled:opacity-30 transition-opacity active:scale-90"
                >
                  <ChevronRight size={22} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Letter + Actions Section */}
      <div className="w-full flex flex-col items-center gap-6">
        {letters.length > 0 && (
          <div className="w-full max-w-2xl flex flex-col gap-4">

            {/* Multi-letter navigation */}
            {letters.length > 1 && (
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => { setLetterIdx(i => Math.max(0, i - 1)); setEnvelopeOpen(false); }}
                  disabled={letterIdx === 0}
                  className="p-3 rounded-full bg-surface-container-high disabled:opacity-30 transition-opacity"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                  편지 {letterIdx + 1} / {letters.length}
                </span>
                <button
                  onClick={() => { setLetterIdx(i => Math.min(letters.length - 1, i + 1)); setEnvelopeOpen(false); }}
                  disabled={letterIdx === letters.length - 1}
                  className="p-3 rounded-full bg-surface-container-high disabled:opacity-30 transition-opacity"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}

            {/* Envelope Card */}
            <div className="relative bg-surface-container-low rounded-2xl border-2 border-dashed border-primary/25 shadow-lg overflow-hidden">

              {/* Envelope visual + prompt */}
              <div
                className="flex flex-col items-center gap-5 pt-8 pb-6 px-6 cursor-pointer select-none"
                onClick={() => !envelopeOpen && setEnvelopeOpen(true)}
              >
                {/* Envelope illustration */}
                <div className="relative w-48 h-32" style={{ perspective: '1000px' }}>

                  {/* Envelope body */}
                  <div className="absolute inset-0 bg-[#ffdadb] rounded-b-2xl rounded-t-lg border border-[#f4b8bc]" />

                  {/* V-lines on envelope front */}
                  <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <svg viewBox="0 0 192 128" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                      <line x1="0" y1="0" x2="96" y2="72" stroke="#f4a8ac" strokeWidth="1.2" opacity="0.7" />
                      <line x1="192" y1="0" x2="96" y2="72" stroke="#f4a8ac" strokeWidth="1.2" opacity="0.7" />
                      <line x1="0" y1="128" x2="96" y2="72" stroke="#f4a8ac" strokeWidth="1.2" opacity="0.5" />
                      <line x1="192" y1="128" x2="96" y2="72" stroke="#f4a8ac" strokeWidth="1.2" opacity="0.5" />
                    </svg>
                  </div>

                  {/* Letter paper (slides up on open) */}
                  <motion.div
                    animate={{ y: envelopeOpen ? -52 : 4 }}
                    transition={{ delay: envelopeOpen ? 0.25 : 0, duration: 0.45, ease: 'easeOut' }}
                    className="absolute left-5 right-5 top-2 bottom-2 bg-white rounded-t-lg z-10 shadow-md flex flex-col items-center justify-center gap-2 p-3 pointer-events-none"
                  >
                    <div className="w-full h-0.5 bg-surface-container-high rounded-full" />
                    <div className="w-3/4 h-0.5 bg-surface-container-high rounded-full" />
                    <div className="w-1/2 h-0.5 bg-surface-container-high rounded-full" />
                    <Heart size={12} className="text-primary mt-1.5" fill="currentColor" />
                  </motion.div>

                  {/* Flap — rotates back when opened */}
                  <motion.div
                    animate={{ rotateX: envelopeOpen ? -180 : 0 }}
                    transition={{ duration: 0.55, ease: 'easeInOut' }}
                    style={{ transformOrigin: 'top', backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 rounded-t-lg z-20 pointer-events-none"
                  >
                    <div
                      className="absolute inset-0 bg-[#ffb2b8] rounded-t-lg"
                      style={{ clipPath: 'polygon(0 0, 100% 0, 50% 72%)' }}
                    />
                  </motion.div>

                  {/* Front face that hides the letter bottom (fades out when open) */}
                  <motion.div
                    animate={{ opacity: envelopeOpen ? 0 : 1 }}
                    transition={{ duration: 0.15, delay: envelopeOpen ? 0 : 0.35 }}
                    className="absolute bottom-0 left-0 right-0 h-[55%] bg-[#ffdadb]/95 z-30 pointer-events-none rounded-b-2xl"
                  />
                </div>

                {/* Text */}
                <div className="text-center">
                  <h3 className="font-display text-xl font-extrabold text-on-surface">
                    {currentLetter?.recipient
                      ? `${currentLetter.recipient} 보내는 편지`
                      : '소중한 분께 드리는 편지'}
                  </h3>
                  {!envelopeOpen && (
                    <p className="text-sm text-on-surface-variant mt-1.5">
                      봉투를 터치해 편지를 열어보세요
                    </p>
                  )}
                </div>

                {!envelopeOpen && (
                  <motion.div
                    animate={{ y: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                  >
                    <ChevronDown size={24} className="text-primary" />
                  </motion.div>
                )}
              </div>

              {/* Letter content (expands when open) */}
              <AnimatePresence>
                {envelopeOpen && currentLetter && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ delay: 0.4, duration: 0.45 }}
                    className="overflow-hidden"
                  >
                    <div className="relative bg-white mx-4 mb-5 rounded-2xl p-8 shadow-sm border border-outline-variant/20 text-center overflow-hidden">
                      <div className="inline-flex items-center gap-2 bg-secondary-container/40 px-4 py-1.5 rounded-full mb-5">
                        <Sparkles size={13} className="text-primary" fill="currentColor" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">편지</span>
                      </div>

                      <p className="font-display text-xl md:text-2xl text-on-surface italic leading-relaxed mb-7">
                        "{currentLetter.message}"
                      </p>

                      <div className="flex items-center justify-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center">
                          <Heart size={15} className="text-primary" fill="currentColor" />
                        </div>
                        <span className="font-bold text-xs text-on-secondary-container uppercase tracking-widest">
                          {currentLetter.recipient || '보내는 이'}
                        </span>
                      </div>

                      <button
                        onClick={() => setEnvelopeOpen(false)}
                        className="mt-5 text-xs text-on-surface-variant/50 hover:text-on-surface-variant transition-colors font-medium"
                      >
                        봉투 닫기
                      </button>

                      <Flower2 size={140} className="absolute -bottom-10 -right-10 text-primary opacity-[0.04] rotate-12" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Background decorative mail icon */}
              <Mail size={72} className="absolute top-3 right-3 text-primary/5 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Action Buttons — creator only */}
        {!isRecipient && (
          <div className="w-full max-w-md flex flex-col gap-4 mt-2">
            <button
              onClick={handleCopyLink}
              className="w-full bg-[#FEE500] hover:bg-[#FDD800] text-[#191919] flex items-center justify-center gap-3 py-6 rounded-full font-display text-lg font-extrabold transition-all shadow-md active:scale-[0.98]"
            >
              <Mail size={24} fill="currentColor" />
              카카오톡으로 공유하기
            </button>

            <button
              onClick={handleCopyLink}
              className="w-full bg-secondary-container text-on-secondary-container flex items-center justify-center gap-3 py-6 rounded-full font-display text-lg font-extrabold hover:opacity-90 transition-all active:scale-[0.98] shadow-md"
            >
              <LinkIcon size={24} />
              {copied ? '링크가 복사되었어요!' : '링크 복사하기'}
            </button>

            <div className="flex items-center justify-center gap-8 mt-4">
              <button className="flex flex-col items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                <div className="bg-surface-container-high p-4 rounded-full">
                  <Download size={24} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">이미지 저장</span>
              </button>

              <div className="w-[1px] h-12 bg-outline-variant" />

              <button
                onClick={() => navigate(`/edit/${id}`)}
                className="flex flex-col items-center gap-2 text-on-surface-variant hover:text-primary transition-colors"
              >
                <div className="bg-surface-container-high p-4 rounded-full">
                  <Edit3 size={24} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">수정하기</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-sm text-center flex flex-col items-center gap-6"
            >
              <div className="bg-secondary-container p-6 rounded-full text-on-secondary-container animate-bounce">
                <Share2 size={48} />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-on-surface">링크가 복사되었어요!</h3>
              <p className="text-on-surface-variant leading-relaxed">
                링크를 소중한 분께 전달해<br />따뜻한 마음을 나눠보세요.
              </p>
              <div className="w-full bg-surface-container-low rounded-2xl px-5 py-3 text-xs text-on-surface-variant font-mono break-all text-left">
                {shareUrl}
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full bg-primary text-on-primary py-4 rounded-full font-bold shadow-lg"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
