import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Truck, Edit3, Camera, Heart, Gift as GiftIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-12 pb-24 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="order-2 lg:order-1 flex flex-col items-start gap-6"
          >
            <div className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-container px-4 py-1.5 rounded-full font-bold text-xs tracking-widest">
              <Sparkles size={14} />
              BEST FOR MOM & DAD
            </div>
            <h1 className="font-display text-4xl md:text-6xl text-on-surface font-extrabold leading-[1.1] max-w-lg">
              부모님께 전하는<br />세상에 하나뿐인 <span className="text-primary underline decoration-secondary-container decoration-8">꽃바구니</span>
            </h1>
            <p className="text-on-surface-variant text-lg md:text-xl max-w-sm leading-relaxed">
              소소한 일상에 특별함을 더하는 가장 따뜻한 방법. 정성을 가득 담아 직접 디자인하는 우리 가족만의 선물입니다.
            </p>
            <div className="flex flex-wrap gap-4 mt-4">
              <button 
                onClick={() => navigate('/create')}
                className="bg-primary text-on-primary px-10 py-5 rounded-full font-bold text-lg kawaii-shadow hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                꽃바구니 만들기
                <ArrowRight size={20} />
              </button>
              <button className="bg-surface-container-high text-secondary px-8 py-5 rounded-full font-bold text-lg hover:bg-surface-container-highest transition-colors">
                둘러보기
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            className="order-1 lg:order-2 relative"
          >
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-secondary-container opacity-20 rounded-full blur-3xl"></div>
            <div className="bg-surface-container-lowest p-4 rounded-[2rem] kawaii-shadow border border-outline-variant/20">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDzdrguW9-7e-KsO9-Kouivd948uDvGbOs8ZH4gpyMe22mN3gbBkYXla9L_vIB6Okrccjd9gfe7OF_HYUwbc33qrIm_zQ_1GAR2UsS0QWedf-XyA9G2XW8XdhbnhdPwIRIwAillY-XA66tdkB7q_0diIMIBxFEq92hGJ5HgIQr4sdU-Ccwhiqf7bU3PhVd-ysb4TlUQ24ZpCyUhasmckc1u1izDXD0y1VOVEdOaAPghGZLbYwjvk4XYLAmUiiL_YFm2b7qChhWhLiM"
                alt="Luxury flower basket" 
                className="rounded-2xl w-full aspect-square object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary p-5 rounded-full text-white shadow-xl animate-float">
                <Heart size={32} fill="currentColor" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Feature Section */}
      <section className="py-24 bg-surface-container-low px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl text-primary font-extrabold mb-4">소소함 속에 담긴 진심</h2>
            <p className="text-on-surface-variant max-w-lg mx-auto text-lg">우리는 단순한 꽃이 아닌, 당신의 따뜻한 마음을 배달합니다.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div 
              whileHover={{ y: -5 }}
              className="md:col-span-2 bg-surface-container-lowest p-10 rounded-[3rem] kawaii-shadow flex flex-col justify-between min-h-[320px] border border-outline-variant/10"
            >
              <div>
                <span className="text-primary-container font-bold text-xs uppercase tracking-[0.2em] mb-4 block">Step 01</span>
                <h3 className="font-display text-3xl font-extrabold leading-tight mb-4">원하는 꽃을<br />직접 선택하세요</h3>
                <p className="text-on-surface-variant max-w-xs text-lg">부모님이 좋아하시는 색상과 꽃말을 담아 하나하나 정성스럽게 고를 수 있습니다.</p>
              </div>
              <div className="flex justify-end">
                <div className="bg-primary/5 p-4 rounded-full">
                  <Camera size={48} className="text-primary" />
                </div>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-primary text-on-primary p-10 rounded-[3rem] shadow-xl relative overflow-hidden flex flex-col justify-between"
            >
              <div className="relative z-10">
                <h3 className="font-display text-2xl font-extrabold mb-4">정성 가득한 메모</h3>
                <p className="text-primary-fixed/80 text-base mb-8">평소 전하지 못한 말을 예쁜 캘리그라피 태그에 담아보세요.</p>
              </div>
              <button className="bg-white text-primary w-full py-4 rounded-full font-bold text-sm tracking-widest hover:bg-surface-container-low transition-colors">
                메모 쓰기
              </button>
              <Edit3 size={120} className="absolute -bottom-6 -right-6 text-white/10" />
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-secondary-container text-on-secondary-container p-10 rounded-[3rem] kawaii-shadow flex flex-col gap-6"
            >
              <div className="bg-on-secondary-container/10 w-fit p-4 rounded-2xl">
                <Truck size={32} />
              </div>
              <h3 className="font-display text-2xl font-extrabold">안전한 전국 배송</h3>
              <p className="text-on-secondary-container/80 text-lg">어디에 계시든 가장 신선한 상태로 정성을 다해 전달해 드립니다.</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="md:col-span-2 bg-surface-container-highest p-10 rounded-[3rem] kawaii-shadow relative overflow-hidden flex flex-col md:flex-row items-center gap-8 border border-outline-variant/10"
            >
              <div className="flex-1">
                <h3 className="font-display text-3xl font-extrabold mb-4">실시간 갤러리</h3>
                <p className="text-on-surface-variant text-lg">다른 분들이 만든 예쁜 꽃바구니를 참고해 보세요.</p>
              </div>
              <div className="flex -space-x-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-20 h-20 rounded-full border-4 border-white overflow-hidden shadow-lg">
                    <img 
                      src={`https://picsum.photos/seed/${i + 10}/200`} 
                      alt="Gallery" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
                <div className="w-20 h-20 rounded-full border-4 border-white bg-primary flex items-center justify-center text-white font-extrabold shadow-lg">
                  +2k
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-[3rem] p-12 md:p-20 text-center kawaii-shadow border-4 border-primary-fixed relative overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative z-10 flex flex-col items-center gap-8"
          >
            <div className="bg-primary/10 p-6 rounded-full text-primary">
              <GiftIcon size={64} fill="currentColor" className="opacity-20" />
              <GiftIcon size={64} className="absolute inset-0 m-6" />
            </div>
            <h2 className="font-display text-4xl md:text-5xl text-on-surface font-extrabold tracking-tight">지금 바로 마음을 표현하세요</h2>
            <p className="text-on-surface-variant text-xl max-w-lg mx-auto">
              작은 꽃 한 송이가 전하는 커다란 행복. <br />마음꽃 바구니와 함께라면 어렵지 않아요.
            </p>
            <button 
              onClick={() => navigate('/create')}
              className="bg-primary text-on-primary px-12 py-6 rounded-full font-bold text-xl kawaii-shadow hover:scale-105 active:scale-95 transition-all"
            >
              나만의 꽃바구니 만들기
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
