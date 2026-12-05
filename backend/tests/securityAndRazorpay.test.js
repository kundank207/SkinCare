import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { env } from '../src/config/env.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../src/services/razorpayService.js';
import { calculateShippingFee, generateOrderNumber } from '../src/services/orderService.js';

test('Razorpay payment signature verification succeeds for valid HMAC and fails for tampered', () => {
  env.razorpay.keySecret = 'test_secret_olivecris_12345';
  const orderId = 'order_Test123';
  const paymentId = 'pay_Test456';

  const validSig = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: validSig,
    }),
    true
  );

  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: 'tampered_signature_000000',
    }),
    false
  );
});

test('Razorpay webhook signature verification validates raw payload HMAC', () => {
  env.razorpay.webhookSecret = 'webhook_secret_olivecris_999';
  const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }), 'utf8');
  const validHeader = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');

  assert.equal(verifyRazorpayWebhookSignature(rawBody, validHeader), true);
  assert.equal(verifyRazorpayWebhookSignature(rawBody, 'invalid_header'), false);
});

test('Shipping fee calculation and order number generation', () => {
  assert.equal(calculateShippingFee(999), 99);
  assert.equal(calculateShippingFee(1499), 0);
  assert.equal(calculateShippingFee(2500), 0);

  const ordNum = generateOrderNumber();
  assert.match(ordNum, /^OLV-\d{8}-[A-F0-9]{6}$/);
});
