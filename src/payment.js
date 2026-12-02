// import { loadRazorpay } from './utils';

// // Opens the Razorpay checkout window for an order created by the backend.
// export async function openCheckout({ order, customer, description, onSuccess, onDismiss, onFail }) {
//   const Razorpay = await loadRazorpay();
//   const rzp = new Razorpay({
//     key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
//     name: 'The Housing Stories', description,
//     prefill: { name: customer.name, email: customer.email, contact: customer.phone },
//     theme: { color: '#0f766e' },
//     modal: { ondismiss: () => onDismiss?.() },
//     handler: (response) => onSuccess(response),
//   });
//   rzp.on?.('payment.failed', (r) => onFail?.(r?.error?.description || 'Payment failed. Please try again.'));
//   rzp.open();
// }



import { api } from './api';

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function openCheckout({
  order,
  checkoutWindow,
  verifyPath,
  as,
  onSuccess,
  onDismiss,
  onFail,
}) {
  if (!order.checkoutUrl) {
    throw new Error('FamGateway checkout URL is missing.');
  }

  if (!checkoutWindow || checkoutWindow.closed) {
    throw new Error(
      'Please allow pop-ups for this website and try again.'
    );
  }

  checkoutWindow.location.href = order.checkoutUrl;

  const start = Date.now();
  const timeout = 5 * 60 * 1000;

  while (Date.now() - start < timeout) {
    await delay(5000);

    try {
      const result = await api(verifyPath, {
        method: 'POST',
        ...(as ? { as } : {}),
        body: JSON.stringify({
          orderId: order.orderId,
        }),
      });

      if (result.status === 'paid') {
        if (!checkoutWindow.closed) {
          checkoutWindow.close();
        }

        await onSuccess?.(result);
        return;
      }

      if (result.status === 'expired') {
        if (!checkoutWindow.closed) {
          checkoutWindow.close();
        }

        onDismiss?.();
        return;
      }
    } catch (error) {
      // Retry transient network or gateway errors.
      if (error.status && error.status < 500) {
        onFail?.(error.message);
        return;
      }
    }
  }

  if (!checkoutWindow.closed) {
    checkoutWindow.close();
  }

  onDismiss?.();
}
