import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra lỗi không mong muốn.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Hệ thống gặp sự cố kết nối dữ liệu. Vui lòng tải lại trang.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyMsg =
          'Hệ thống cơ sở dữ liệu tạm thời đạt giới hạn truy cập trong ngày. Giới hạn sẽ tự động đặt lại vào ngày mai.';
      } else if (this.state.errorMessage.includes('permission')) {
        friendlyMsg =
          'Bạn không có quyền thực hiện thao tác này. Chỉ tài khoản Chủ sở hữu đã xác thực mới được phép chỉnh sửa.';
      }

      return (
        <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border-2 border-[#DDE7F2] shadow-xl p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="font-heading text-xl font-extrabold text-[#183B72]">
              Đã Xảy Ra Lỗi Hệ Thống
            </h2>
            <p className="text-sm text-[#6F8196] font-medium leading-relaxed">{friendlyMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 bg-[#287BD6] hover:bg-[#1D63B3] text-white px-5 py-3 rounded-2xl font-extrabold text-sm shadow-md cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tải Lại Ứng Dụng</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
