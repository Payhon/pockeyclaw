// Minimal placeholder type, will be fully defined by the auth implementation module.
export type User = {
  id: string;
  email?: string;
  isAnonymous?: boolean;
};

export interface AuthService {
  getCurrentUser(): Promise<User | null>;
  signIn(provider: string, credentials?: any): Promise<User>;
  signUpWithOtp(details: {
    email: string;
    password?: string;
    name?: string;
  }): Promise<{ navigateToOtp: boolean; error?: string }>;
  verifyOtp(otpDetails: {
    email: string;
    otp: string;
  }): Promise<{ success: boolean; user?: User; error?: string }>;
  signOut(): Promise<void>;
  initiateGuestSession(): Promise<User>;
  onAuthStateChanged(callback: (user: User | null) => void): () => void;
  requestPasswordReset(
    email: string,
  ): Promise<{ success: boolean; error?: string }>;
  resetPassword(details: {
    token: string;
    newPassword: string;
  }): Promise<{ success: boolean; error?: string }>;
  verifyPasswordResetToken(
    token: string,
  ): Promise<{ valid: boolean; error?: string }>;
}
