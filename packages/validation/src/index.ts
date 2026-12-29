import { Role } from '@school/types';

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  return cleaned.length >= 7 && cleaned.length <= 15;
}

export function isValidRole(role: string): role is Role {
  return Object.values(Role).includes(role as Role);
}

export function isValidTimeFormat(time: string): boolean {
  // HH:mm format
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
}

export function isValidDateFormat(dateStr: string): boolean {
  // YYYY-MM-DD
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}
