import { fallbackPriceFor } from './trial';

function webPrice(): string {
  const locale = typeof navigator !== 'undefined' ? navigator.language : 'en-GB';
  return fallbackPriceFor(locale);
}

export type PurchaseResult =
  | { kind: 'purchased' }
  | { kind: 'cancelled' }
  | { kind: 'unavailable'; message: string }
  | { kind: 'failed'; message: string };

export type RestoreResult =
  | { kind: 'restored' }
  | { kind: 'missing'; message: string }
  | { kind: 'unavailable'; message: string }
  | { kind: 'failed'; message: string };

export type BillingSnapshot = {
  lifetime: boolean;
  priceString: string;
  firstSeen: string | null;
};

const WEB_CHECKOUT = 'Store checkout runs on the iOS and Android apps.';
const WEB_RESTORE = 'Restore Purchase runs on the iOS and Android apps.';

export async function configureBilling(): Promise<BillingSnapshot> {
  return { lifetime: false, priceString: webPrice(), firstSeen: null };
}

export async function refreshBilling(): Promise<BillingSnapshot> {
  return configureBilling();
}

export function listenForBilling(_onChange: (snapshot: BillingSnapshot) => void): () => void {
  return () => undefined;
}

export async function purchaseLifetime(): Promise<PurchaseResult> {
  return { kind: 'unavailable', message: WEB_CHECKOUT };
}

export async function restoreLifetime(): Promise<RestoreResult> {
  return { kind: 'unavailable', message: WEB_RESTORE };
}
