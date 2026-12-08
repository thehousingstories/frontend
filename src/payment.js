import { api } from './api';
import { loadRazorpay } from './utils';

// Uses Razorpay's hosted Checkout.js. The server creates the order and verifies
// the signature plus captured payment status before marking any booking as paid.
export async function openCheckout({
  order,
  checkoutWindow,
  verifyPath,
  as,
  customer,
  description = 'Property visit booking',
  onSuccess,
  onDismiss,
  onFail,
}) {
  if (!order?.keyId || !order?.orderId || !order?.amount) {
    throw new Error('Razorpay order details are incomplete. Check the server configuration.');
  }

  try {
    const Razorpay = await loadRazorpay();
    if (checkoutWindow && !checkoutWindow.closed) checkoutWindow.close();

    const options = {
      key: order.keyId,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'The Housing Stories',
      description,
      order_id: order.orderId,
      prefill: {
        name: customer?.name || order.customer?.name || '',
        email: customer?.email || order.customer?.email || '',
        contact: customer?.phone || order.customer?.phone || '',
      },
      theme: { color: '#0f766e' },
      modal: { ondismiss: () => onDismiss?.() },
      handler: async (response) => {
        try {
          const verified = await api(verifyPath, {
            method: 'POST',
            ...(as ? { as } : {}),
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          if (verified.status === 'paid') await onSuccess?.(verified);
          else onFail?.('Payment was received but is not yet confirmed. Please contact us before paying again.');
        } catch (error) {
          onFail?.(error.message || 'Could not verify the payment. Please contact support with your payment ID.');
        }
      },
    };

    const checkout = new Razorpay(options);
    checkout.on('payment.failed', (event) => {
      onFail?.(event?.error?.description || 'Payment failed. Please try again.');
    });
    checkout.open();
  } catch (error) {
    if (checkoutWindow && !checkoutWindow.closed) checkoutWindow.close();
    throw error;
  }
}
