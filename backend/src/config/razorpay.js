import Razorpay from 'razorpay';

const keyId = process.env.RAZORPAY_KEY_ID?.trim();
const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

export const razorpayConfigured =
  Boolean(keyId) &&
  Boolean(keySecret) &&
  !keyId.includes('xxxxxxxx') &&
  !keySecret.includes('placeholder');

export const razorpay = new Razorpay({
  key_id: keyId || 'rzp_test_placeholder',
  key_secret: keySecret || 'rzp_secret_placeholder',
});