import React, { useState } from 'react';
import { ASSETS } from '../data/assets';
import { isSoundEnabled, toggleSound, playClickSound } from '../utils/audio';
import { Volume2, VolumeX, Menu, X, Shield, BookOpen, Gamepad2, Info, Sparkles, Lock, Award, LogOut } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, params?: Record<string, string | number>) => void;
  favoriteCount: number;
  unlockedBadgeCount: number;
  totalBadgeCount: number;
  onOpenBadgesModal: () => void;
  isAdminLoggedIn?: boolean;
  onAdminLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  unlockedBadgeCount,
  totalBadgeCount,
  onOpenBadgesModal,
  isAdminLoggedIn = false,
  onAdminLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled());

  const handleSoundToggle = () => {
    const newState = toggleSound();
    setSoundOn(newState);
    playClickSound();
  };

  const navItems = [
    { id: 'home', label: 'Trang chủ', icon: Sparkles },
    { id: 'library', label: 'Thư viện game', icon: Gamepad2 },
    { id: 'about', label: 'Giới thiệu', icon: Info },
    {
      id: 'admin',
      label: isAdminLoggedIn ? 'Bảng Quản trị (Admin)' : 'Góc giáo viên & Quản trị',
      icon: isAdminLoggedIn ? Shield : Lock,
      badge: isAdminLoggedIn ? '👑 Chủ sở hữu' : '🔒 Bảo mật',
    },
  ];

  const handleNavClick = (viewId: string) => {
    playClickSound();
    onNavigate(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#DDE7F2] shadow-xs">
      {/* Top micro banner for Public Official Release */}
      <div className="bg-gradient-to-r from-[#183B72] via-[#287BD6] to-[#183B72] text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2 flex-wrap">
        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        <span>Hệ thống GameHub Chiến Binh • Cổng Trò Chơi Học Tập Tiểu Học Trực Tuyến</span>
        <span className="text-amber-200 text-xs font-bold">
          • Created by Fb Sương Bạch - Đội Chiến Binh
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer group text-left transition-transform active:scale-95"
          title="Về trang chủ GameHub Chiến Binh"
        >
          <img
            src={ASSETS.logo}
            alt="GameHub Chiến Binh Logo"
            className="h-12 w-auto object-contain drop-shadow-sm group-hover:scale-105 transition-transform"
          />
          <div className="hidden sm:block">
            <div className="text-xl font-extrabold text-[#183B72] leading-none font-heading tracking-tight flex items-center gap-1.5">
              GAMEHUB <span className="text-[#FF983D]">CHIẾN BINH</span>
            </div>
            <p className="text-xs font-semibold text-[#6F8196] tracking-wide mt-0.5">
              Thư viện game học tập tiểu học
            </p>
          </div>
        </button>

        {/* Center / Right: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#287BD6] text-white shadow-sm'
                    : 'text-[#213650] hover:bg-[#F5F8FF] hover:text-[#287BD6]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#6F8196]'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FF983D]/15 text-[#FF983D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Achievement Badges Button */}
          <button
            onClick={() => {
              playClickSound();
              onOpenBadgesModal();
            }}
            className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#183B72] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all btn-3d"
            title="Xem bộ sưu tập Huy hiệu thành tích"
          >
            <Award className="w-4 h-4 text-[#FF983D]" />
            <span className="hidden lg:inline">Huy hiệu:</span>
            <span className="bg-[#FF983D] text-white px-1.5 py-0.5 rounded-md text-[11px]">
              {unlockedBadgeCount}/{totalBadgeCount}
            </span>
          </button>

          {/* Audio toggle button */}
          <button
            onClick={handleSoundToggle}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
              soundOn
                ? 'bg-[#E6FAF7] border-[#2FBCA9]/30 text-[#0F766E] hover:bg-[#CCFBF1]'
                : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'
            }`}
            title={soundOn ? 'Âm thanh: BẬT (Bấm để tắt)' : 'Âm thanh: TẮT (Bấm để bật)'}
            aria-label="Bật/Tắt âm thanh"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[#2FBCA9]" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-400" />
            )}
            <span className="hidden xl:inline text-xs font-bold">
              {soundOn ? 'Âm thanh' : 'Tắt tiếng'}
            </span>
          </button>

          {/* Teacher CTA Button */}
          {isAdminLoggedIn ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={() => handleNavClick('admin')}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-transform active:scale-95 cursor-pointer"
                title="Bảng Quản Trị Hệ Thống (Đang đăng nhập quyền Chủ sở hữu)"
              >
                <Shield className="w-4 h-4 text-amber-300" />
                <span>Admin (Chủ sở hữu)</span>
              </button>
              {onAdminLogout && (
                <button
                  onClick={() => {
                    playClickSound();
                    onAdminLogout();
                  }}
                  className="p-2.5 rounded-xl bg-gray-100 hover:bg-rose-50 text-gray-500 hover:text-rose-600 border border-gray-200 transition-colors cursor-pointer"
                  title="Đăng xuất Quản trị"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('admin')}
              className="hidden sm:flex items-center gap-2 bg-[#FF983D] hover:bg-[#F97316] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-transform active:scale-95 cursor-pointer btn-3d"
              title="Khu vực Quản trị bảo mật dành riêng cho Chủ sở hữu"
            >
              <Lock className="w-4 h-4" />
              <span>Khu Vực Quản Trị</span>
            </button>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 rounded-xl bg-[#F5F8FF] text-[#183B72] border border-[#DDE7F2] hover:bg-[#EEF6FF] cursor-pointer"
            aria-label="Mở menu điều hướng"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#DDE7F2] px-4 pt-2 pb-6 space-y-2 shadow-lg animate-fadeIn">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-base font-bold transition-all cursor-pointer ${
                  isActive ? 'bg-[#287BD6] text-white' : 'text-[#213650] hover:bg-[#F5F8FF]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FF983D]/15 text-[#FF983D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBadgesModal();
            }}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-[#183B72] font-bold"
          >
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-[#FF983D]" />
              <span>Huy hiệu thành tích</span>
            </div>
            <span className="bg-[#FF983D] text-white px-2.5 py-0.5 rounded-full text-xs font-extrabold">
              {unlockedBadgeCount}/{totalBadgeCount}
            </span>
          </button>

          <div className="pt-2 border-t border-[#DDE7F2] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#6F8196]">Trạng thái âm thanh</span>
            <button
              onClick={handleSoundToggle}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 ${
                soundOn ? 'bg-[#E6FAF7] text-[#0F766E]' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-[#2FBCA9]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              {soundOn ? 'Đang bật' : 'Đang tắt'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
