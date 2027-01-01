import type {AppDatabase} from '../types';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  // Add UTF-8 BOM so Gujarati characters open accurately in Excel/Google Sheets
  const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {type: 'text/csv;charset=utf-8;'});
  triggerDownload(blob, filename);
}

export function downloadJSONBackup(db: AppDatabase): void {
  const dateTag = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(db, null, 2)], {type: 'application/json;charset=utf-8;'});
  triggerDownload(blob, `rr-wellness-team-backup-${dateTag}.json`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function validateImportedBackup(data: unknown): AppDatabase | null {
  if (!data || typeof data !== 'object') return null;
  const candidate = data as Partial<AppDatabase>;
  if (
    !Array.isArray(candidate.users) ||
    !Array.isArray(candidate.bmiRecords) ||
    !Array.isArray(candidate.dailyRecords) ||
    !Array.isArray(candidate.appointments) ||
    !candidate.settings
  ) {
    return null;
  }
  if (candidate.users.length === 0) return null;
  return {
    version: typeof candidate.version === 'number' ? candidate.version : 1,
    users: candidate.users,
    bmiRecords: candidate.bmiRecords,
    dailyRecords: candidate.dailyRecords,
    appointments: candidate.appointments,
    settings: candidate.settings,
  };
}
