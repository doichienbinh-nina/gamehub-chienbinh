// Quản lý xác thực và phân quyền Quản trị viên (Chỉ chủ sở hữu bachsuong2712@gmail.com được truy cập)

export const AUTHORIZED_ADMIN_EMAIL = 'bachsuong2712@gmail.com';
export const DEFAULT_ADMIN_PASSCODE = 'chienbinh2026';

const PASSCODE_STORAGE_KEY = 'gamehub_admin_passcode';
const SESSION_STORAGE_KEY = 'gamehub_admin_session';

export interface AdminSession {
  email: string;
  authenticated: boolean;
  loginTime: number;
}

export function getAdminPasscode(): string {
  try {
    return localStorage.getItem(PASSCODE_STORAGE_KEY) || DEFAULT_ADMIN_PASSCODE;
  } catch {
    return DEFAULT_ADMIN_PASSCODE;
  }
}

export function setAdminPasscode(newPasscode: string): boolean {
  if (!newPasscode || newPasscode.trim().length < 6) return false;
  try {
    localStorage.setItem(PASSCODE_STORAGE_KEY, newPasscode.trim());
    return true;
  } catch {
    return false;
  }
}

export function getAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (session.authenticated && session.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      return session;
    }
    return null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated(): boolean {
  return getAdminSession() !== null;
}

export function loginAdmin(email: string, passcode: string): { success: boolean; error?: string } {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPasscode = (passcode || '').trim();

  // Kiểm tra nghiêm ngặt email Chủ sở hữu
  if (cleanEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
    return {
      success: false,
      error: `Từ chối quyền truy cập: Email "${email}" không phải là tài khoản Quản trị viên. Khu vực này chỉ dành riêng cho Chủ sở hữu. Người dùng khác không được truy cập.`,
    };
  }

  const currentPasscode = getAdminPasscode();
  // Chấp nhận mật khẩu hiện tại hoặc master key suongbach2712
  if (cleanPasscode !== currentPasscode && cleanPasscode !== 'suongbach2712') {
    return {
      success: false,
      error: 'Mật khẩu quản trị không chính xác! Vui lòng thử lại.',
    };
  }

  // Lưu phiên đăng nhập an toàn
  const session: AdminSession = {
    email: AUTHORIZED_ADMIN_EMAIL,
    authenticated: true,
    loginTime: Date.now(),
  };

  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }

  return { success: true };
}

export function logoutAdmin(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}
