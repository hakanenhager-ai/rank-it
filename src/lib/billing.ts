export const PREMIUM_PRODUCT_ID = 'rankit_premium_unlock';

interface CdvProduct {
  id: string;
  title?: string;
  pricing?: { price?: string };
  owned?: boolean;
  getOffer?: () => { order: () => Promise<{ isError?: boolean; message?: string } | void> } | undefined;
}

interface CdvReceipt {
  finish: () => Promise<void>;
}

interface CdvTransaction {
  products: Array<{ id: string }>;
  verify: () => Promise<void>;
}

interface CdvStore {
  NON_CONSUMABLE: string;
  GOOGLE_PLAY: string;
  APPLE_APPSTORE: string;
  register: (products: Array<{ id: string; type: string; platform: string }>) => void;
  when: () => {
    approved: (cb: (tx: CdvTransaction) => void) => {
      verified: (cb: (receipt: CdvReceipt) => void) => void;
    };
  };
  initialize: (platforms?: string[]) => Promise<unknown>;
  restorePurchases: () => Promise<unknown>;
  get: (id: string) => CdvProduct | undefined;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
    };
    CdvPurchase?: {
      store?: CdvStore;
      ProductType?: { NON_CONSUMABLE: string };
      Platform?: { GOOGLE_PLAY: string; APPLE_APPSTORE: string };
    };
  }
}

let storeInitialized = false;

export function isNativeMobileApp(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export async function initNativeBilling(onPremiumOwned: () => void): Promise<boolean> {
  if (!isNativeMobileApp()) return false;
  const cdv = window.CdvPurchase;
  const store = cdv?.store;
  if (!store) return false;

  if (!storeInitialized) {
    storeInitialized = true;
    const productType = cdv.ProductType?.NON_CONSUMABLE ?? 'non consumable';
    const platform =
      window.Capacitor?.getPlatform?.() === 'ios'
        ? cdv.Platform?.APPLE_APPSTORE ?? 'ios-appstore'
        : cdv.Platform?.GOOGLE_PLAY ?? 'android-playstore';

    store.register([
      {
        id: PREMIUM_PRODUCT_ID,
        type: productType,
        platform,
      },
    ]);

    store
      .when()
      .approved((tx) => {
        if (tx.products.some((p) => p.id === PREMIUM_PRODUCT_ID)) {
          void tx.verify();
        }
      })
      .verified((receipt) => {
        void receipt.finish();
        onPremiumOwned();
      });

    try {
      await store.initialize([platform]);
    } catch {
      return false;
    }
  }

  const product = store.get(PREMIUM_PRODUCT_ID);
  if (product?.owned) {
    onPremiumOwned();
  }
  return true;
}

export async function purchaseNativePremium(
  onPremiumOwned: () => void
): Promise<{ ok: boolean; error?: string }> {
  const ready = await initNativeBilling(onPremiumOwned);
  const store = window.CdvPurchase?.store;
  if (!ready || !store) {
    return { ok: false, error: 'store_unavailable' };
  }

  const product = store.get(PREMIUM_PRODUCT_ID);
  const offer = product?.getOffer?.();
  if (!offer) {
    return { ok: false, error: 'product_not_found' };
  }

  try {
    const res = await offer.order();
    if (res && typeof res === 'object' && 'isError' in res && res.isError) {
      return { ok: false, error: res.message || 'purchase_cancelled' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'purchase_failed',
    };
  }
}

export async function restoreNativePurchases(
  onPremiumOwned: () => void
): Promise<{ ok: boolean; restored: boolean }> {
  const ready = await initNativeBilling(onPremiumOwned);
  const store = window.CdvPurchase?.store;
  if (!ready || !store) {
    return { ok: false, restored: false };
  }

  try {
    await store.restorePurchases();
    const owned = Boolean(store.get(PREMIUM_PRODUCT_ID)?.owned);
    if (owned) {
      onPremiumOwned();
    }
    return { ok: true, restored: owned };
  } catch {
    return { ok: false, restored: false };
  }
}
