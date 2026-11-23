// No-op UTMify stubs
export const initUTMTracking = () => {};
export const trackPageView = (_p?: string) => {};
export const trackInitiateCheckout = (_v?: number, _c?: string) => {};
export const trackPurchase = (_id: string, _v: number, _c?: string) => {};
export const captureUTMParams = () => ({});
export const storeUTMData = (_d: unknown) => {};
export const getStoredUTMData = () => null;
export const getUTMDataForConversion = () => null;
export const storeUtmParams = () => false;
