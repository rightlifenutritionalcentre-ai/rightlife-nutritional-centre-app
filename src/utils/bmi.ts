import type {BMIRecord, ReportPeriod} from '../types';

export function calculateBMI(heightCm: number, weightKg: number): number {
  if (heightCm <= 0 || weightKg <= 0) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): BMIRecord['category'] {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

export function cmToFeetInches(cm: number): {feet: number; inches: number} {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  if (inches === 12) return {feet: feet + 1, inches: 0};
  return {feet, inches};
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Number(((feet * 12 + inches) * 2.54).toFixed(1));
}

export function lbsToKg(lbs: number): number {
  return Number((lbs * 0.45359237).toFixed(1));
}

export function kgToLbs(kg: number): number {
  return Number((kg / 0.45359237).toFixed(1));
}

export function getHealthyWeightRange(heightCm: number): {minKg: number; maxKg: number} {
  const heightM = heightCm / 100;
  if (heightM <= 0) return {minKg: 0, maxKg: 0};
  return {
    minKg: Number((18.5 * heightM * heightM).toFixed(1)),
    maxKg: Number((24.9 * heightM * heightM).toFixed(1)),
  };
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysAgoISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateDisplay(iso: string, locale: 'gu' | 'en' = 'gu'): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(locale === 'gu' ? 'gu-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDateRangeForPeriod(
  period: ReportPeriod,
  customFrom: string,
  customTo: string
): {from: string; to: string} {
  const today = getTodayISO();
  if (period === 'custom') {
    return {
      from: customFrom || getDaysAgoISO(30),
      to: customTo || today,
    };
  }
  const daysMap: Record<Exclude<ReportPeriod, 'custom'>, number> = {
    daily: 0,
    weekly: 6,
    monthly: 29,
    quarterly: 89,
    yearly: 364,
  };
  return {
    from: getDaysAgoISO(daysMap[period]),
    to: today,
  };
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const cleanDigits = phoneRaw.replace(/[^\d]/g, '');
  const phone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
