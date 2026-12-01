import React from 'react';
import { ASSETS } from '../data/assets';
import { Trophy, Sparkles, BookOpen, ArrowRight, ShieldCheck, Star } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface BannerProps {
  onChallengeClick: () => void;
  onNewGamesClick: () => void;
  onTeacherClick: () => void;
}

export const PromotionalBanners: React.FC<BannerProps> = ({
  onChallengeClick,
  onNewGamesClick,
  onTeacherClick,
}) => {
  return (
    <div className="space-y-8 my-10">
      {/* 1. B02 — Banner Thử Thách Tuần (Race to victory with trophy, gifts and stars) */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300 shadow-md">
        <div className="absolute inset-0 z-0">
          <img
            src={ASSETS.bannerWeeklyChallenge}
            alt="Đường đua thử thách tuần"
            className="w-full h-full object-cover object-right"
          />
          {/* Left gradient overlay ensuring high contrast HTML text */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent md:w-3/5" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl text-left space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold">
            <Trophy className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>Thử Thách Chiến Binh Tuần Này</span>
          </div>
          <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B72] leading-tight">
            Chinh Phục Đỉnh Cao: <br />
            <span className="text-[#FF983D]">Rinh Cúp Vàng Tri Thức!</span>
          </h3>
          <p className="text-sm text-[#213650]/85 font-medium leading-relaxed">
            Tham gia giải 10 câu hỏi đố vui tổng hợp Tiếng Anh & Toán Học nhanh nhất để ghi tên lên Bảng Vàng danh dự và tích lũy huy hiệu Chiến Binh Siêu Đẳng!
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                playClickSound();
                onChallengeClick();
              }}
              className="inline-flex items-center gap-2 bg-[#FF983D] hover:bg-[#F97316] text-white px-5 py-3 rounded-2xl font-extrabold text-sm shadow-md shadow-orange-500/20 transition-transform active:scale-95 cursor-pointer btn-3d"
            >
              <span>Tham Gia Thử Thách Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. B01 — Banner Dành Cho Giáo Viên (Classroom 3D with whiteboard & tablet) */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#2FBCA9]/40 shadow-md">
        <div className="absolute inset-0 z-0">
          <img
            src={ASSETS.bannerTeacher}
            alt="Góc giáo viên tiểu học"
            className="w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent md:w-3/5" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl text-left space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-900 border border-teal-300 text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5 text-teal-600" />
            <span>Dành Riêng Cho Quý Thầy Cô Tiểu Học</span>
          </div>
          <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B72] leading-tight">
            Quản Lý Trò Chơi &amp; <br />
            <span className="text-[#2FBCA9]">Ngân Hàng Câu Hỏi Riêng</span>
          </h3>
          <p className="text-sm text-[#213650]/85 font-medium leading-relaxed">
            Thầy cô dễ dàng tùy biến bộ câu đố theo từng bài học SGK Kết Nối Tri Thức hay Cambridge. Hệ thống tự động đảo câu hỏi và đáp án cho học sinh làm bài tập nhóm hoặc thi đua trực tiếp!
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                playClickSound();
                onTeacherClick();
              }}
              className="inline-flex items-center gap-2 bg-[#183B72] hover:bg-[#0E2449] text-white px-5 py-3 rounded-2xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer btn-3d"
            >
              <ShieldCheck className="w-4 h-4 text-[#2FBCA9]" />
              <span>Truy Cập Bảng Quản Trị Đề</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
