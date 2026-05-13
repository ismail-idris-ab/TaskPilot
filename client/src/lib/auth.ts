import { api } from "./api";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  isEmailVerified: boolean;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

type AuthResponse = {
  success: true;
  message: string;
  data: {
    user: AuthUser;
  };
};

type LogoutResponse = {
  success: true;
  message: string;
  data: {
    loggedOut: boolean;
  };
};

export const register = async (payload: RegisterPayload) => {
  const response = await api.post<AuthResponse>("/auth/register", payload);
  return response.data;
};

export const login = async (payload: LoginPayload) => {
  const response = await api.post<AuthResponse>("/auth/login", payload);
  return response.data;
};

export const getCurrentSession = async () => {
  const response = await api.get<AuthResponse>("/auth/me");
  return response.data;
};

export const logout = async () => {
  const response = await api.post<LogoutResponse>("/auth/logout");
  return response.data;
};
