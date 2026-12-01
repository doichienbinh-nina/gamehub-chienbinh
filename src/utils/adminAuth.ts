import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

// Xác thực quyền Quản trị viên qua Firebase Google Auth (Chỉ Chủ sở hữu được phép truy cập & ghi dữ liệu)
export const AUTHORIZED_ADMIN_EMAIL = 'bachsuong2712@gmail.com';

export function isAuthorizedOwnerUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return (
    user.emailVerified === true &&
    user.email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
  );
}

export function isAdminAuthenticated(): boolean {
  return isAuthorizedOwnerUser(auth.currentUser);
}

export function subscribeToAdminAuth(
  callback: (isOwner: boolean, user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    const isOwner = isAuthorizedOwnerUser(user);
    callback(isOwner, user);
  });
}

export async function signInAdminWithGoogle(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    if (!isAuthorizedOwnerUser(user)) {
      // Immediately revoke non-owner session so unauthorized users cannot stay signed in
      await signOut(auth);
      return {
        success: false,
        error:
          'Từ chối quyền truy cập: Tài khoản Google này không phải là Chủ sở hữu hệ thống. Khu vực này chỉ dành riêng cho Chủ sở hữu. Người dùng khác không được truy cập.',
      };
    }

    return { success: true };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        success: false,
        error: 'Bạn đã đóng cửa sổ đăng nhập Google. Vui lòng thử lại.',
      };
    }
    if (code === 'auth/popup-blocked') {
      return {
        success: false,
        error:
          'Trình duyệt đang chặn cửa sổ bật lên (Popup). Vui lòng cho phép popup cho trang này rồi thử lại.',
      };
    }
    return {
      success: false,
      error: 'Không thể xác thực tài khoản Google lúc này. Vui lòng thử lại.',
    };
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // ignore
  }
}
