/**
 * Safe monetization and advertising configuration boundary.
 *
 * Ads stay completely disabled until:
 * 1. Google AdSense approves the live production domain.
 * 2. A valid VITE_ADSENSE_CLIENT_ID is supplied via environment configuration.
 * 3. A Google-certified CMP (TCF v2.2+) is active for EEA, UK, and Switzerland visitors.
 *
 * Optional ad-free support is NOT activated. Never trust a client-side boolean
 * as proof of payment; future verification must run server-side with a verified
 * payment gateway supporting Algerian merchants (e.g., Chargily Pay / SlickPay).
 */

export interface AdConfig {
  adsEnabled: boolean;
  publisherId: string | null;
  adFreeActivated: false;
  cmpRequiredRegions: readonly string[];
}

export function getAdConfig(): AdConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const rawId = env.VITE_ADSENSE_CLIENT_ID?.trim() ?? '';
  const validFormat = /^ca-pub-\d{10,20}$/.test(rawId);

  return {
    adsEnabled: validFormat,
    publisherId: validFormat ? rawId : null,
    adFreeActivated: false,
    cmpRequiredRegions: ['EEA', 'UK', 'CH'],
  };
}
