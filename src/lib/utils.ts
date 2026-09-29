import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { TIMEZONE, DATE_FORMAT, DAY_FORMAT } from './constants';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from 'date-fns';

export function getCurrentIST(): Date {
  return toZonedTime(new Date(), TIMEZONE);
}

export function getISTDateString(date?: Date): string {
  const d = date || new Date();
  return formatInTimeZone(d, TIMEZONE, 'yyyy-MM-dd');
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatInTimeZone(d, TIMEZONE, DATE_FORMAT);
}

export function formatDay(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatInTimeZone(d, TIMEZONE, DAY_FORMAT);
}

export function parseISTDate(dateString: string): Date {
  return toZonedTime(new Date(dateString), TIMEZONE);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function generateTransactionId(): string {
  const dateStr = getISTDateString().replace(/-/g, '');
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RD-${dateStr}-${randomStr}`;
}

export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: 1 }), // Monday start
    end: endOfWeek(date, { weekStartsOn: 1 })
  };
}

export function getMonthRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date)
  };
}

export function calculatePercentage(achieved: number, target: number): number | null {
  if (target === 0) return null;
  return (achieved / target) * 100;
}

export function validateEAN(ean: string): boolean {
  const eanRegex = /^(\d{8}|\d{12}|\d{13}|\d{14})$/;
  return eanRegex.test(ean);
}

export function luhnCheck(imei: string): boolean {
  let sum = 0;
  for (let i = 0; i < imei.length; i++) {
    let digit = parseInt(imei[i], 10);
    if ((imei.length - i) % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function validateIMEI(imei: string): boolean {
  if (!/^\d{15}$/.test(imei)) return false;
  return luhnCheck(imei);
}
