import { closeWebSession, httpClient, restoreWebSession } from "../api/httpClient";
import type {
  ApiMessageDto,
  AuthResponseDto,
  ForgotPasswordRequestDto,
  GoogleSignInRequestDto,
  LoginUserDto,
  MobileCodeRequestDto,
  MobileCodeVerificationDto,
  MobileRegistrationRequestDto,
  RegisterUserDto,
  ResetPasswordRequestDto
} from "../types/auth";

export const authService = {
  async login(payload: LoginUserDto) {
    const { data } = await httpClient.post<AuthResponseDto>("/Auth/login", payload);
    return data;
  },

  async register(payload: RegisterUserDto) {
    const { data } = await httpClient.post<AuthResponseDto>(
      "/Auth/register",
      payload
    );
    return data;
  },

  async googleSignIn(payload: GoogleSignInRequestDto) {
    const { data } = await httpClient.post<AuthResponseDto>("/Auth/google", payload);
    return data;
  },

  async requestMobileRegistrationCode(payload: MobileRegistrationRequestDto) {
    const { data } = await httpClient.post<ApiMessageDto>(
      "/Auth/mobile/register/request-code",
      payload
    );
    return data;
  },

  async verifyMobileRegistration(payload: MobileCodeVerificationDto) {
    const { data } = await httpClient.post<AuthResponseDto>(
      "/Auth/mobile/register/verify",
      payload
    );
    return data;
  },

  async requestMobileLoginCode(payload: MobileCodeRequestDto) {
    const { data } = await httpClient.post<ApiMessageDto>(
      "/Auth/mobile/login/request-code",
      payload
    );
    return data;
  },

  async verifyMobileLogin(payload: MobileCodeVerificationDto) {
    const { data } = await httpClient.post<AuthResponseDto>(
      "/Auth/mobile/login/verify",
      payload
    );
    return data;
  },

  async forgotPassword(payload: ForgotPasswordRequestDto) {
    const { data } = await httpClient.post<ApiMessageDto>(
      "/Auth/forgot-password",
      payload
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordRequestDto) {
    const { data } = await httpClient.post<AuthResponseDto>(
      "/Auth/reset-password",
      payload
    );
    return data;
  },

  restoreSession: (forceRefresh = false) => restoreWebSession(forceRefresh),

  logout: closeWebSession
};
