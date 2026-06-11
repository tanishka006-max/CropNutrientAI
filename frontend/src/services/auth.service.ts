import { ApiService } from "./api.service";
import type { User, AuthTokens, LoginCredentials, RegisterData } from "@/types/auth.types";
import type { ApiResponse } from "@/types/api.types";

interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

class AuthService extends ApiService {
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    return this.post<AuthResponse>("/auth/login", credentials);
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return this.post<AuthResponse>("/auth/register", data);
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.post<null>("/auth/logout");
  }

  async refreshTokens(refreshToken: string): Promise<ApiResponse<AuthTokens>> {
    return this.post<AuthTokens>("/auth/refresh", { refreshToken });
  }

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return this.post<null>("/auth/forgot-password", { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<null>> {
    return this.post<null>("/auth/reset-password", { token, newPassword });
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return this.get<User>("/auth/me");
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    return this.patch<User>("/auth/me", data);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<null>> {
    return this.post<null>("/auth/change-password", { currentPassword, newPassword });
  }
}

export const authService = new AuthService();
