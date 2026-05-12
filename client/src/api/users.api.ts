import { api } from './axios';
import type { User } from '../types';

export const getUsers = async (): Promise<User[]> => {
  const { data } = await api.get<{ users: User[] }>('/users');
  return data.users;
};

export const getMe = async (): Promise<User> => {
  const { data } = await api.get<{ user: User }>('/users/me');
  return data.user;
};
