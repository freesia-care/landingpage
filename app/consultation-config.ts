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

export function getConsultationConfig(): ConsultationConfig {
  const controller = read('CONSULTATION_CONTROLLER');
  const retention = read('CONSULTATION_RETENTION');
  const consentVersion = read('CONSULTATION_CONSENT_VERSION');
  return {
    enabled: read('CONSULTATION_ENABLED') === 'true' &&
      !!controller && !!retention && !!consentVersion &&
      !!getConsultationDestination() && !!getConsultationOrigin(),
    controller,
    retention,
    consentVersion,
  };
}
