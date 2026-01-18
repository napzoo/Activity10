/**
 * User/Authentication service
 */
import { apiClient } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Organizer' | 'Staff' | 'Attendee';  // ← Add 'Attendee'
  userType?: 'user' | 'attendee';
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role: 'Admin' | 'Organizer' | 'Staff';
}

export const userService = {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<User> {
  return apiClient.post<User>('/auth/login', credentials);  // ← Must be /auth/login, not /users/login
},

  /**
   * Create new user
   */
  async createUser(data: CreateUserDto): Promise<User> {
    return apiClient.post<User>('/users', data);
  },

  /**
   * Get all users (with optional search)
   */
  async getAllUsers(search?: string): Promise<User[]> {
    return apiClient.get<User[]>('/users', search ? { search } : undefined);
  },

  /**
   * Get user by ID
   */
  async getUserById(id: number): Promise<User> {
    return apiClient.get<User>(`/users/${id}`);
  },

  /**
   * Update user
   */
  async updateUser(id: number, data: Partial<CreateUserDto>): Promise<User> {
    return apiClient.patch<User>(`/users/${id}`, data);
  },

  /**
   * Delete user
   */
  async deleteUser(id: number): Promise<void> {
    return apiClient.delete<void>(`/users/${id}`);
  },
};
