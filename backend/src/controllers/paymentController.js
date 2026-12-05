import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';
import { markOrderAsPaid } from '../services/orderService.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../services/razorpayService.js';

export const verifyPayment = asyncHandler(async (req, res) => {
  const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!order_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, 'Missing payment verification parameters.');
  }

  const paymentRows = await query(
    'SELECT id, order_id, user_id, razorpay_order_id, status FROM payments WHERE order_id = ? AND razorpay_order_id = ? LIMIT 1',
    [order_id, razorpay_order_id]
  );

  if (!paymentRows.length) {
    throw new ApiError(404, 'Payment record not found.');
  }

  if (paymentRows[0].user_id !== req.user.id) {
    throw new ApiError(403, 'Unauthorized payment verification.');
  }

  const isValid = verifyRazorpayPaymentSignature({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  });

  if (!isValid) {
    await query(
      `UPDATE payments SET status = 'failed', failure_reason = 'Invalid Razorpay signature' WHERE id = ?`,
      [paymentRows[0].id]
    );
    await query(`UPDATE orders SET payment_status = 'Failed' WHERE id = ? AND payment_status != 'Paid'`, [order_id]);
    throw new ApiError(400, 'Payment signature verification failed. Order not marked as paid.');
  }

  const result = await markOrderAsPaid({
    orderId: Number(order_id),
    userId: req.user.id,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  res.json({
    success: true,
    message: result.alreadyProcessed ? 'Order was already verified and paid.' : 'Payment verified successfully.',
    order: result.order,
  });
});

export const markPaymentFailed = asyncHandler(async (req, res) => {
  const { order_id, razorpay_order_id, reason } = req.body;
  if (!order_id) {
    throw new ApiError(400, 'Order ID is required.');
  }

  const orderRows = await query('SELECT id, user_id, payment_status FROM orders WHERE id = ?', [order_id]);
  if (!orderRows.length || orderRows[0].user_id !== req.user.id) {
    throw new ApiError(404, 'Order not found.');
  }

  if (orderRows[0].payment_status !== 'Paid') {
    await query(`UPDATE orders SET payment_status = 'Failed' WHERE id = ?`, [order_id]);
    if (razorpay_order_id) {
      await query(
        `UPDATE payments SET status = 'failed', failure_reason = ? WHERE order_id = ? AND razorpay_order_id = ?`,
        [reason || 'Payment cancelled or failed by customer', order_id, razorpay_order_id]
      );
    }
  }

  res.json({ success: true, message: 'Payment failure recorded.' });
});

export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody;

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    throw new ApiError(400, 'Invalid Razorpay webhook signature.');
  }

  const event = req.body;
  const eventType = event?.event;

  if (eventType === 'payment.captured' || eventType === 'order.paid') {
    const paymentEntity = event.payload?.payment?.entity;
    if (paymentEntity?.order_id) {
      const paymentRows = await query(
        'SELECT order_id, user_id FROM payments WHERE razorpay_order_id = ? LIMIT 1',
        [paymentEntity.order_id]
      );
      if (paymentRows.length) {
        await markOrderAsPaid({
          orderId: paymentRows[0].order_id,
          userId: paymentRows[0].user_id,
          razorpayOrderId: paymentEntity.order_id,
          razorpayPaymentId: paymentEntity.id,
          method: paymentEntity.method || null,
          webhookVerified: true,
          rawPayload: event,
        });
      }
    }
  } else if (eventType === 'payment.failed') {
    const paymentEntity = event.payload?.payment?.entity;
    if (paymentEntity?.order_id) {
      await query(
        `UPDATE payments
         SET status = 'failed',
             failure_reason = ?,
             webhook_verified = 1,
             raw_payload = ?
         WHERE razorpay_order_id = ? AND status != 'captured'`,
        [
          paymentEntity.error_description || 'Payment failed',
          JSON.stringify(event),
          paymentEntity.order_id,
        ]
      );
    }
  }

  res.json({ status: 'ok' });
});
