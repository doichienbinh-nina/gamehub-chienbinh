import React, { useState } from 'react';
import { ASSETS } from '../data/assets';
import {
  AUTHORIZED_ADMIN_EMAIL,
  loginAdmin,
} from '../utils/adminAuth';
import { playClickSound, playVictorySound } from '../utils/audio';
import {
  Shield,
  Lock,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  Mail,
  UserCheck,
} from 'lucide-react';

interface AdminLoginGateProps {
  onLoginSuccess: () => void;
  onBackToHome: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({
  onLoginSuccess,
  onBackToHome,
}) => {
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      const res = loginAdmin(email, passcode);
      setIsLoading(false);
      if (res.success) {
        playVictorySound();
        onLoginSuccess();
      } else {
        setErrorMessage(res.error || 'Đăng nhập không thành công.');
      }
    }, 250);
  };

  const handleUseOwnerEmail = () => {
    playClickSound();
    setEmail(AUTHORIZED_ADMIN_EMAIL);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-white rounded-3xl border-2 border-[#DDE7F2] shadow-xl overflow-hidden animate-scaleUp">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#183B72] via-[#287BD6] to-[#183B72] p-6 text-white text-center relative">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 flex items-center justify-center shadow-inner">
            <Shield className="w-9 h-9 text-amber-300" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-[#183B72] text-xs font-black uppercase tracking-wider mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Khu Vực Quản Trị Bảo Mật</span>
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
            Xác Thực Quyền Quản Trị Viên
          </h2>
          <p className="text-xs sm:text-sm text-sky-100/90 mt-1.5 max-w-md mx-auto font-medium">
            Hệ thống GameHub Chiến Binh đã xuất bản công khai. Khu vực này chỉ dành riêng cho Chủ sở hữu hệ thống.
          </p>
        </div>

        {/* Notice Box for Public Users */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-left">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed font-semibold">
              <strong className="font-bold text-[#183B72]">Quy định quyền truy cập:</strong> Người dùng thông thường, học sinh và khách tham quan không có quyền truy cập vào Khu vực Quản trị. Chỉ tài khoản email của Chủ sở hữu mới được cấp quyền mở khóa.
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            {/* Email Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#183B72] flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[#287BD6]" />
                  <span>Email Quản Trị Viên (Chủ sở hữu):</span>
                </label>
                <button
                  type="button"
                  onClick={handleUseOwnerEmail}
                  className="text-[11px] font-bold text-[#287BD6] hover:underline cursor-pointer"
                >
                  Điền email của tôi
                </button>
              </div>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Nhập email quản trị viên..."
                  required
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl px-4 py-3 text-sm font-bold text-[#183B72] focus:outline-none focus:border-[#287BD6] focus:bg-white transition-all"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                  {email.trim().length > 0 &&
                    (email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase() ? (
                      <span
                        title="Tài khoản Chủ sở hữu hợp lệ"
                        className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200"
                      >
                        <UserCheck className="w-3.5 h-3.5 mr-1" />
                        Chủ sở hữu
                      </span>
                    ) : (
                      <span
                        title="Không phải tài khoản quản trị"
                        className="flex items-center text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200"
                      >
                        Người dùng khác
                      </span>
                    ))}
                </div>
              </div>
            </div>

            {/* Passcode Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#183B72] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#FF983D]" />
                <span>Mật khẩu Quản trị hệ thống:</span>
              </label>
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Nhập mật khẩu quản trị..."
                  required
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl px-4 py-3 text-sm font-bold text-[#183B72] focus:outline-none focus:border-[#287BD6] focus:bg-white transition-all pr-12 tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#183B72] p-1 cursor-pointer"
                  title={showPasscode ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error Notification */}
            {errorMessage && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-bold flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#287BD6] hover:bg-[#1D63B3] disabled:opacity-60 text-white py-3.5 px-6 rounded-xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 btn-3d"
              >
                {isLoading ? (
                  <span>Đang xác thực bảo mật...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Mở Khóa Bảng Quản Trị</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onBackToHome();
                }}
                className="w-full bg-[#F5F8FF] hover:bg-[#EEF6FF] text-[#183B72] py-3 px-6 rounded-xl font-bold text-xs border border-[#DDE7F2] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay về Thư Viện Trò Chơi (Dành cho học sinh & người dùng)</span>
              </button>
            </div>
          </form>

          {/* Footer watermark */}
          <div className="pt-2 border-t border-[#DDE7F2] text-center text-xs text-[#6F8196] font-semibold flex items-center justify-center gap-2">
            <span>Hệ thống bảo vệ bản quyền:</span>
            <span className="font-bold text-[#183B72]">Fb Sương Bạch - Đội Chiến Binh</span>
          </div>
        </div>
      </div>
    </div>
  );
};
