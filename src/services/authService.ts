import { httpClient } from "../api/httpClient";
import type { AuthResponseDto, LoginUserDto, RegisterUserDto } from "../types/auth";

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
  }
};
