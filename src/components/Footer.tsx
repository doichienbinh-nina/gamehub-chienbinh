import React from 'react';
import { ASSETS } from '../data/assets';
import { SUBJECTS } from '../data/gamesData';
import { Heart, Sparkles, BookOpen, HelpCircle } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string, params?: Record<string, string | number>) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#183B72] text-white pt-14 pb-8 border-t-4 border-[#287BD6] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Col 1: Brand & Mascot */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.logo}
                alt="Logo GameHub Chiến Binh"
                className="h-14 w-auto object-contain bg-white/10 rounded-2xl p-1 backdrop-blur-xs"
              />
              <div>
                <h3 className="font-heading text-xl font-bold tracking-tight">GAMEHUB CHIẾN BINH</h3>
                <p className="text-xs text-sky-200">Thư viện game học tập tiểu học</p>
              </div>
            </div>
            <p className="text-sm text-sky-100/80 leading-relaxed">
              Hệ thống trò chơi học tập tương tác theo chương trình Giáo dục Tiểu học.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-bold text-amber-300 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Khối Lớp Học Tập</span>
            </h4>
            <ul className="space-y-2 text-sm text-sky-100/90 font-medium">
              {[1, 2, 3, 4, 5].map((grade) => (
                <li key={grade}>
                  <button
                    onClick={() => onNavigate('library', { grade })}
                    className="hover:text-amber-300 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>Trò chơi học tập Khối Lớp {grade}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Subjects */}
          <div>
            <h4 className="font-heading text-lg font-bold text-amber-300 mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>Bộ Môn Tiểu Học</span>
            </h4>
            <ul className="space-y-2 text-sm text-sky-100/90 font-medium">
              {SUBJECTS.map((sub) => (
                <li key={sub.id}>
                  <button
                    onClick={() => onNavigate('library', { subject: sub.id })}
                    className="hover:text-amber-300 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{sub.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Educator & Admin */}
          <div className="space-y-4">
            <h4 className="font-heading text-lg font-bold text-amber-300 mb-4 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              <span>Dành Cho Quản Trị Viên</span>
            </h4>
            <p className="text-sm text-sky-100/80 leading-relaxed">
              Khu vực Quản trị bảo mật dành riêng cho Chủ sở hữu hệ thống để biên soạn ngân hàng đề, điều chỉnh trò chơi và cấu hình hệ thống.
            </p>
            <button
              onClick={() => onNavigate('admin')}
              className="w-full bg-[#FF983D] hover:bg-[#F97316] text-white py-2.5 px-4 rounded-xl font-bold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Vào Bảng Quản Trị Hệ Thống (🔒)</span>
            </button>
          </div>
        </div>

        {/* Mascot duo small banner & Creator signature */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sky-200/80 font-medium">
          <div className="flex items-center gap-3">
            <img
              src={ASSETS.mascotDuo}
              alt="Mascots Chiến Binh"
              className="h-10 w-auto object-contain"
            />
            <span>Đồng hành cùng học sinh tiểu học trên mọi nẻo đường tri thức.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span>Thiết kế vì tình yêu giáo dục trẻ thơ</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 inline mx-0.5" />
            <span className="font-extrabold text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-lg border border-amber-300/30">
              Created by Fb Sương Bạch - Đội Chiến Binh
            </span>
            <span>• © 2026 GameHub Chiến Binh.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
