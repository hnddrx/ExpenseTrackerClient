export type LoginUserDto = {
  email: string;
  password: string;
};

export type RegisterUserDto = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthResponseDto = {
  success: boolean;
  message: string;
  token: string;
  tokenExpiresAtUtc?: string | null;
  refreshToken?: string;
};

export type ApiMessageDto = {
  message: string;
};

export type GoogleSignInRequestDto = {
  idToken: string;
};

export type MobileRegistrationRequestDto = {
  fullName: string;
  phoneNumber: string;
};

export type MobileCodeRequestDto = {
  phoneNumber: string;
};

export type MobileCodeVerificationDto = MobileCodeRequestDto & {
  code: string;
};

export type ForgotPasswordRequestDto = {
  email: string;
};

export type ResetPasswordRequestDto = {
  email: string;
  token: string;
  newPassword: string;
};

export type AuthUser = {
  userId?: string;
  email?: string;
  expiresAt?: number;
};
