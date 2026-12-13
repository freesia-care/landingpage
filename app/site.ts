// Publish only customer-approved values here. Empty values never produce links.
export const site = {
  phone: '',
  kakaoUrl: '',
  blogUrl: '',
  address: '',
  hours: '',
  businessName: '',
  representative: '',
  businessNumber: '',
};
const configuredUrl = process.env.SITE_URL;
export const publicUrl = configuredUrl && /^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(configuredUrl)
  ? new URL(configuredUrl) : undefined;
export const isPublic = process.env.SITE_PUBLIC === 'true' && !!publicUrl;
export function officialUrl(value: string, host: 'kakao' | 'naver') {
  try {
    const url = new URL(value);
    const allowed = host === 'kakao' ? ['pf.kakao.com'] : ['blog.naver.com'];
    return url.protocol === 'https:' && allowed.includes(url.hostname) ? url.href : undefined;
  } catch { return undefined; }
}
export const phoneHref = site.phone && /\d{3}/.test(site.phone.replace(/[^\d]/g, '')) && /^[+\d()\s-]+$/.test(site.phone)
  ? `tel:${site.phone.replace(/[^+\d]/g, '')}` : undefined;
export const kakaoHref = officialUrl(site.kakaoUrl, 'kakao');
export const blogHref = officialUrl(site.blogUrl, 'naver');
