import React, { useState } from 'react';
import { ASSETS } from '../data/assets';
import { Search, Sparkles, BookOpen, Gamepad2, ArrowRight } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface HeroProps {
  onSearch: (query: string) => void;
  onExplore: () => void;
  onTeacherClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onSearch, onExplore, onTeacherClick }) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      playClickSound();
      onSearch(searchInput.trim());
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8 my-4 shadow-xl border border-sky-200">
      {/* Background Image: Desktop (BG01) vs Mobile (BG02) */}
      <div className="absolute inset-0 z-0">
        <picture>
          <source media="(min-width: 768px)" srcSet={ASSETS.heroBgDesktop} />
          <img
            src={ASSETS.heroBgMobile}
            alt="Thế giới học tập phiêu lưu GameHub Chiến Binh"
            className="w-full h-full object-cover object-center"
          />
        </picture>
        {/* Soft overlay gradient to ensure high readability of HTML text */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/75 to-transparent md:w-3/5" />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-16 lg:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Column: HTML Text & Interactive Controls */}
        <div className="w-full md:w-3/5 lg:w-7/12 text-left space-y-5">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF6FF] border border-[#287BD6]/30 text-[#183B72] text-xs sm:text-sm font-bold shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-[#FF983D] animate-ping" />
            <Sparkles className="w-4 h-4 text-[#FF983D]" />
            <span>Kho Game Học Tập Tiểu Học Tương Tác 2026</span>
          </div>

          {/* 2-line Heading with Baloo 2 font */}
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#183B72] tracking-tight leading-tight">
            Chơi Vui Khám Phá <br className="hidden sm:inline" />
            <span className="text-[#287BD6]">Chiến Binh</span>{' '}
            <span className="text-[#FF983D]">Tri Thức!</span>
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg text-[#213650]/85 font-medium max-w-xl leading-relaxed">
            Hệ thống mini-game sinh động môn Tiếng Anh, Toán, Tiếng Việt, Khoa học và STEM dành riêng cho học sinh lớp 1 – 5. Đố vui thông minh, tự động đổi đề, giải thích câu sai chi tiết và vui nhộn!
          </p>

          {/* Quick Search Box */}
          <form onSubmit={handleSearchSubmit} className="max-w-lg relative flex items-center">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6F8196]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm trò chơi, môn học hoặc từ vựng (ví dụ: thỏ đào cà rốt, tiếng anh, phép nhân)..."
                className="w-full pl-12 pr-28 py-3.5 bg-white rounded-2xl border-2 border-[#DDE7F2] text-[#213650] placeholder-[#6F8196] font-semibold text-sm shadow-md focus:border-[#287BD6] focus:outline-none focus:ring-3 focus:ring-[#287BD6]/20 transition-all"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#287BD6] hover:bg-[#1D63B3] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                Tìm Kiếm
              </button>
            </div>
          </form>

          {/* Primary CTA Buttons using spec button styles */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {/* CTA 1: Khám phá trò chơi (U02 button visual style) */}
            <button
              onClick={() => {
                playClickSound();
                onExplore();
              }}
              className="group relative flex items-center gap-3 bg-[#287BD6] hover:bg-[#1E62AE] text-white px-6 py-3.5 rounded-2xl font-extrabold text-base shadow-lg shadow-blue-500/25 transition-all btn-3d cursor-pointer"
            >
              <Gamepad2 className="w-5 h-5 text-white" />
              <span>Khám Phá Trò Chơi</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* CTA 2: Góc giáo viên (U03 button visual style) */}
            <button
              onClick={() => {
                playClickSound();
                onTeacherClick();
              }}
              className="flex items-center gap-2.5 bg-white hover:bg-[#F5F8FF] text-[#183B72] border-2 border-[#2FBCA9] px-5 py-3 rounded-2xl font-bold text-sm shadow-sm transition-all btn-3d cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#2FBCA9]" />
              <span>Góc Giáo Viên & Ngân Hàng Đề</span>
            </button>
          </div>

          {/* Features Highlights */}
          <div className="flex items-center gap-4 pt-1 text-xs text-[#6F8196] font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2FBCA9]" />
              Đảo đề & đổi thứ tự đáp án tự động
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF983D]" />
              Âm thanh chuẩn sư phạm
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#8A72E9]" />
              Giải thích cặn kẽ câu sai
            </span>
          </div>
        </div>

        {/* Right Column: 3D Mascot Graphic */}
        <div className="w-full md:w-2/5 lg:w-5/12 flex items-center justify-center relative">
          <div className="relative">
            {/* Soft decorative background glow */}
            <div className="absolute inset-0 bg-[#FFC947]/30 blur-3xl rounded-full transform scale-90" />
            
            {/* Mascot Image (M03: Cặp mascot chung đứng cạnh nhau, hoặc M01 bé trai) */}
            <img
              src={ASSETS.mascotDuo}
              alt="Mascot GameHub Chiến Binh"
              className="relative z-10 w-auto h-72 sm:h-80 md:h-96 lg:h-[420px] object-contain drop-shadow-2xl animate-soft-float"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
