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
};

export type AuthUser = {
  userId?: string;
  email?: string;
  expiresAt?: number;
};
