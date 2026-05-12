import { api } from './axios';
import type { AuthResponse } from '../types';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export const login = async (input: LoginInput): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/auth/login', input);
  return data;
};

export const register = async (input: RegisterInput): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/auth/register', input);
  return data;
};
