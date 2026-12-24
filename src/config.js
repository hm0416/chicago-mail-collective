const e = import.meta.env
export const EMAIL = e.VITE_EMAIL || 'trinitybrandt@gmail.com'
export const INSTAGRAM = e.VITE_INSTAGRAM_HANDLE || '@trinityleighbrandt'
export const INSTAGRAM_URL = e.VITE_INSTAGRAM_URL || 'https://www.instagram.com/trinityleighbrandt/'
// Stripe customer portal login link: subscribers manage or cancel here. Swap for the live link when going live.
export const PORTAL_URL = e.VITE_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/test_dRmeV66EybsP7sJ5cy8Zq00'
