import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL, PACKAGE_TYPE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { fallbackPriceFor, FALLBACK_PRICE, LIFETIME_ENTITLEMENT, LIFETIME_PACKAGE, LIFETIME_PRODUCT } from './trial';

function localFallback(): string {
  try {
    return fallbackPriceFor(Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    return FALLBACK_PRICE;
  }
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

let configured = false;
let lifetimePackage: PurchasesPackage | null = null;

function extraKey(name: 'revenueCatIosKey' | 'revenueCatAndroidKey'): string {
  const extra = Constants.expoConfig?.extra as Record<string, unknown> | undefined;
  const value = extra?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function apiKey(): string {
  if (Platform.OS === 'ios') {
    return (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || extraKey('revenueCatIosKey')).trim();
  }
  return (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || extraKey('revenueCatAndroidKey')).trim();
}

function snapshotFrom(info: CustomerInfo | null, priceString = localFallback()): BillingSnapshot {
  return {
    lifetime: Boolean(info?.entitlements.active[LIFETIME_ENTITLEMENT]),
    priceString: priceString || localFallback(),
    firstSeen: info?.firstSeen ?? null,
  };
}

async function loadLifetimePackage(): Promise<PurchasesPackage | null> {
  const offerings = await Purchases.getOfferings();
  const current = offerings.current ?? offerings.all.default ?? null;
  const packages = current?.availablePackages ?? [];
  const match =
    packages.find((item) => item.identifier === LIFETIME_PACKAGE) ??
    packages.find((item) => item.product.identifier === LIFETIME_PRODUCT) ??
    packages.find((item) => item.packageType === PACKAGE_TYPE.LIFETIME) ??
    current?.lifetime ??
    null;
  lifetimePackage = match;
  return match;
}

export async function configureBilling(): Promise<BillingSnapshot> {
  try {
    if (!configured) {
      Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.INFO);
      Purchases.configure({ apiKey: apiKey() });
      configured = true;
    }
    const [info, pack] = await Promise.all([Purchases.getCustomerInfo(), loadLifetimePackage().catch(() => null)]);
    return snapshotFrom(info, pack?.product.priceString ?? FALLBACK_PRICE);
  } catch {
    return { lifetime: false, priceString: FALLBACK_PRICE, firstSeen: null };
  }
}

export async function refreshBilling(): Promise<BillingSnapshot> {
  try {
    if (!configured) return configureBilling();
    const info = await Purchases.getCustomerInfo();
    return snapshotFrom(info, lifetimePackage?.product.priceString ?? FALLBACK_PRICE);
  } catch {
    return { lifetime: false, priceString: lifetimePackage?.product.priceString ?? FALLBACK_PRICE, firstSeen: null };
  }
}

export function listenForBilling(onChange: (snapshot: BillingSnapshot) => void): () => void {
  const listener = (info: CustomerInfo) => {
    onChange(snapshotFrom(info, lifetimePackage?.product.priceString ?? FALLBACK_PRICE));
  };
  try {
    Purchases.addCustomerInfoUpdateListener(listener);
  } catch {
    return () => undefined;
  }
  return () => {
    try {
      Purchases.removeCustomerInfoUpdateListener(listener);
    } catch {
      // The native module may already be gone.
    }
  };
}

export async function purchaseLifetime(): Promise<PurchaseResult> {
  try {
    if (!configured) await configureBilling();
    const pack = lifetimePackage ?? (await loadLifetimePackage());
    if (!pack) return { kind: 'failed', message: 'The lifetime unlock is not available from the store yet.' };
    const result = await Purchases.purchasePackage(pack);
    if (result.customerInfo.entitlements.active[LIFETIME_ENTITLEMENT]) return { kind: 'purchased' };
    return { kind: 'failed', message: 'The purchase finished, but lifetime access is not active yet.' };
  } catch (error) {
    const cancelled = Boolean((error as { userCancelled?: boolean } | null)?.userCancelled);
    if (cancelled) return { kind: 'cancelled' };
    const message = error instanceof Error ? error.message : 'The purchase could not be completed.';
    return { kind: 'failed', message };
  }
}

export async function restoreLifetime(): Promise<RestoreResult> {
  try {
    if (!configured) await configureBilling();
    const info = await Purchases.restorePurchases();
    if (info.entitlements.active[LIFETIME_ENTITLEMENT]) return { kind: 'restored' };
    return { kind: 'missing', message: 'No lifetime purchase was found for this store account.' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Restore Purchase could not be completed.';
    return { kind: 'failed', message };
  }
}
