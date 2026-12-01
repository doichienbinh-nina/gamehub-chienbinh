import React from 'react';
import { ASSETS } from '../data/assets';
import { playClickSound } from '../utils/audio';
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Heart,
  Gamepad2,
  Award,
  ArrowRight
} from 'lucide-react';

interface AboutViewProps {
  onExplore: () => void;
  onTeacherAdmin: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onExplore, onTeacherAdmin }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 border-2 border-[#DDE7F2] shadow-sm flex flex-col md:flex-row items-center gap-8 lg:gap-12">
        <div className="w-full md:w-3/5 space-y-5 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#287BD6] text-xs font-bold border border-blue-200">
              <Sparkles className="w-4 h-4 text-[#FF983D]" />
              <span>Sứ Mệnh Giáo Dục Tiểu Học Đổi Mới</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-900 text-xs font-extrabold border border-amber-300 shadow-xs">
              <span>✨ Created by Fb Sương Bạch - Đội Chiến Binh</span>
            </div>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#183B72] leading-tight">
            Về Dự Án <br />
            <span className="text-[#287BD6]">GameHub</span> <span className="text-[#FF983D]">Chiến Binh</span>
          </h1>

          <p className="text-base sm:text-lg text-[#213650]/85 font-medium leading-relaxed">
            <strong>GameHub Chiến Binh</strong> là thư viện trò chơi học tập tương tác số hóa được thiết kế chuyên biệt cho giáo viên và học sinh tiểu học từ lớp 1 đến lớp 5. Ứng dụng phương pháp <em>Game-based Learning (Học qua trò chơi)</em>, dự án biến mỗi tiết học thành hành trình phiêu lưu khám phá đầy màu sắc và niềm vui.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                playClickSound();
                onExplore();
              }}
              className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Khám Phá Trò Chơi</span>
            </button>
            <button
              onClick={() => {
                playClickSound();
                onTeacherAdmin();
              }}
              className="bg-white hover:bg-[#F5F8FF] text-[#183B72] border-2 border-[#2FBCA9] px-5 py-3 rounded-2xl font-bold text-sm shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-[#2FBCA9]" />
              <span>Bảng Quản Trị Hệ Thống (🔒)</span>
            </button>
          </div>
        </div>

        {/* Mascot Duo Image */}
        <div className="w-full md:w-2/5 flex items-center justify-center">
          <img
            src={ASSETS.mascotDuo}
            alt="Mascots GameHub Chiến Binh"
            className="w-full max-w-sm h-auto object-contain drop-shadow-xl animate-soft-float"
          />
        </div>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-[#287BD6]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#183B72]">
            Chuẩn Khung Chương Trình
          </h3>
          <p className="text-sm text-[#6F8196] leading-relaxed">
            Hệ thống câu hỏi và dạng game bám sát định hướng phát triển năng lực của Bộ GD&ĐT (Kết nối tri thức, Cánh diều, Chân trời sáng tạo) và tiếng Anh Cambridge, Global Success.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-[#2FBCA9]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#183B72]">
            Đảo Đề Tự Động &amp; Giải Thích
          </h3>
          <p className="text-sm text-[#6F8196] leading-relaxed">
            Mỗi lượt chơi được thuật toán xáo trộn cả câu hỏi lẫn thứ tự 4 đáp án. Sau khi kết thúc, học sinh được chỉ rõ câu sai bằng màu đỏ in đậm kèm lời giải thích sư phạm cặn kẽ.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-[#FF983D]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#183B72]">
            An Toàn Tuyệt Đối Cho Bé
          </h3>
          <p className="text-sm text-[#6F8196] leading-relaxed">
            Không yêu cầu học sinh đăng nhập hay khai báo thông tin cá nhân. Không quảng cáo gây xao nhãng. Âm thanh sinh động, thiết kế 3D tươi sáng và tích cực.
          </p>
        </div>
      </div>

      {/* Mascot Story Section */}
      <div className="bg-gradient-to-r from-[#183B72] to-[#287BD6] text-white rounded-3xl p-8 sm:p-12 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4 text-left">
            <span className="text-amber-300 font-bold text-xs uppercase tracking-wider">
              Nhân vật biểu trưng
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Gặp Gỡ Đôi Bạn Mascot Chiến Binh Tri Thức
            </h2>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
              <strong>Bé Trai Chiến Binh</strong> với chiếc băng đô xanh ngôi sao vàng và áo choàng biểu trưng cho lòng dũng cảm, sự tự tin và tư duy logic. <br />
              <strong>Bé Gái Chiến Binh</strong> với nơ cam rực rỡ và cuốn sách tri thức biểu trưng cho sự cần cù, trí tuệ sáng tạo và tình yêu ngôn ngữ, nghệ thuật.
            </p>
            <p className="text-xs text-sky-200">
              Hai bạn sẽ luôn xuất hiện để đồng hành, suy nghĩ gợi ý câu đố và trao cúp vinh quang khi học sinh hoàn thành xuất sắc các thử thách!
            </p>
          </div>

          <div className="md:col-span-4 flex items-center justify-center">
            <img
              src={ASSETS.mascotCelebrate}
              alt="Mascot Chiến Binh chúc mừng"
              className="h-64 w-auto object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
