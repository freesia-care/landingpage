import { settings } from './opening.ts';

export type ConsultationConfig = {
  enabled: boolean;
  controller: string;
  retention: string;
  consentVersion: string;
};

const read = (key: string) => process.env[key]?.trim() ?? '';

// Configuration is server-owned. Never accept a destination from a form request.
export function getConsultationDestination(): URL | null {
  try {
    const url = new URL(read('CONSULTATION_WEBHOOK_URL'));
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || url.hash ||
      !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(host) ||
      /^[\d.]+$/.test(host) ||
      /(?:^|\.)(?:localhost|local|internal|lan|home|localdomain)$/.test(host)) return null;
    return url;
  } catch { return null; }
}

export function getConsultationOrigin(): string | null {
  try {
    const value = read('CONSULTATION_ORIGIN');
    const url = new URL(value);
    const allowedProtocol = url.protocol === 'https:' || value === 'http://localhost:3000';
    if (!allowedProtocol || url.username || url.password || url.origin !== value) return null;
    return url.origin;
  } catch { return null; }
}

export function usesPostgres() {
  const storage = read('CONSULTATION_STORAGE');
  return storage === 'postgres' || (!storage && process.env.NODE_ENV === 'development' && !read('CONSULTATION_WEBHOOK_URL'));
}

export function getConsultationConfig(): ConsultationConfig {
  const postgres = usesPostgres();
  const development = postgres && process.env.NODE_ENV === 'development';
  const controller = read('CONSULTATION_CONTROLLER') || (development ? '프리지아 요양원 (로컬 테스트)' : '');
  const retention = read('CONSULTATION_RETENTION') || (development ? '테스트 종료 시까지' : '');
  const consentVersion = read('CONSULTATION_CONSENT_VERSION') || (development ? 'local-consultation-v1' : '');
  const enabled = read('CONSULTATION_ENABLED');
  const ready = postgres ? settings().admin :
    ['', 'webhook'].includes(read('CONSULTATION_STORAGE')) && !!getConsultationDestination() && !!getConsultationOrigin();
  return {
    enabled: (enabled === 'true' || (development && !enabled)) && ready && !!controller && !!retention && !!consentVersion,
    controller,
    retention,
    consentVersion,
  };
}
