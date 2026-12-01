import { Session, User } from '../types';
import {
  getStoredComplaints,
  getStoredSession,
  getStoredUsers,
  isStorageAvailable,
  saveStoredComplaints,
  saveStoredSession,
  saveStoredUsers,
} from './storage';

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getCurrentUser(): User | null {
  const session = getStoredSession();
  if (!session) return null;
  const users = getStoredUsers();
  const user = users.find((u) => u.id === session.userId);
  if (!user) {
    return null;
  }
  return user;
}

export function loginUser(email: string, password: string): AuthResult {
  if (!isStorageAvailable()) {
    return {
      success: false,
      error: 'Browser localStorage is unavailable. Unable to sign in.',
    };
  }

  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail || !password) {
    return {
      success: false,
      error: 'Please enter both your email address and password.',
    };
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return {
      success: false,
      error: 'Please enter a valid email address.',
    };
  }

  const users = getStoredUsers();
  const user = users.find((u) => u.email.toLowerCase() === trimmedEmail);

  if (!user || user.password !== password) {
    return {
      success: false,
      error: 'Invalid email or password. Please check your credentials and try again.',
    };
  }

  const session: Session = {
    userId: user.id,
    email: user.email,
    role: user.role,
    loggedInAt: new Date().toISOString(),
  };

  saveStoredSession(session);
  return { success: true, user };
}

export function registerCitizen(params: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): AuthResult {
  if (!isStorageAvailable()) {
    return {
      success: false,
      error: 'Browser localStorage is unavailable. Unable to create account.',
    };
  }

  const name = params.name.trim();
  const email = params.email.trim().toLowerCase();
  const { password, confirmPassword } = params;

  if (!name || !email || !password || !confirmPassword) {
    return {
      success: false,
      error: 'All fields are required.',
    };
  }

  if (name.length < 2) {
    return {
      success: false,
      error: 'Full name must be at least 2 characters long.',
    };
  }

  if (!EMAIL_REGEX.test(email)) {
    return {
      success: false,
      error: 'Please enter a valid email address.',
    };
  }

  if (password.length < 6) {
    return {
      success: false,
      error: 'Password must be at least 6 characters long.',
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: 'Passwords do not match.',
    };
  }

  const users = getStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return {
      success: false,
      error: 'An account with this email is already registered.',
    };
  }

  // Public registration always creates a citizen account
  const newUser: User = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    email,
    password,
    role: 'citizen',
    createdAt: new Date().toISOString(),
    isDemo: false,
  };

  saveStoredUsers([...users, newUser]);

  const session: Session = {
    userId: newUser.id,
    email: newUser.email,
    role: 'citizen',
    loggedInAt: new Date().toISOString(),
  };
  saveStoredSession(session);

  return { success: true, user: newUser };
}

export function logoutUser(): void {
  if (!isStorageAvailable()) return;
  saveStoredSession(null);
}

export function updateUserName(userId: string, newName: string): AuthResult {
  if (!isStorageAvailable()) {
    return { success: false, error: 'Browser localStorage is unavailable.' };
  }

  const trimmed = newName.trim();
  if (trimmed.length < 2) {
    return { success: false, error: 'Display name must be at least 2 characters long.' };
  }

  const users = getStoredUsers();
  const targetIndex = users.findIndex((u) => u.id === userId);
  if (targetIndex === -1) {
    return { success: false, error: 'User account not found.' };
  }

  const targetUser = users[targetIndex];
  if (targetUser.role !== 'citizen') {
    return { success: false, error: 'Only citizen accounts can edit their display name here.' };
  }

  const updatedUser: User = { ...targetUser, name: trimmed };
  const updatedUsers = [...users];
  updatedUsers[targetIndex] = updatedUser;
  saveStoredUsers(updatedUsers);

  // Sync ownerName in complaints owned by this user
  const complaints = getStoredComplaints();
  const updatedComplaints = complaints.map((c) =>
    c.ownerId === userId ? { ...c, ownerName: trimmed } : c
  );
  saveStoredComplaints(updatedComplaints);

  return { success: true, user: updatedUser };
}
