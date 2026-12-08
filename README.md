# The Housing Stories — Digital Books Storefront

A small, static React/Vite storefront. It has a single landing page with a digital-book catalogue, prices, purchase-link slots, delivery explanation and policy dialogs. It does not include property listings, user accounts, real-estate visit booking or the old property payment flow.

## Run locally

```bash
npm install
npm run dev
```

Build for static hosting:

```bash
npm run build
```

Upload the generated `dist/` folder to your static host.

## Before publishing

1. Open `src/books.js` and replace the sample titles, descriptions, prices and cover images with your actual books. Do not advertise sample books as available products.
2. For each book, add its genuine hosted checkout/payment URL to `paymentUrl`. Until a URL is added, the page intentionally shows “Purchase link coming soon” and does not pretend to accept payment.
3. Confirm how and when the purchased eBook will be delivered, and update the “How it works” section and policies to match your actual process.
4. Update the contact email and add your legal business name, business address and customer-support/grievance contact details where required by your payment provider and applicable law.
5. Ensure the payment gateway application, website, invoices and checkout descriptions all accurately identify the goods as digital books/eBooks or story publications. Do not describe the business as something else to bypass a restricted-category decision.
6. Ask the gateway to confirm that digital books/eBooks are an accepted category for your account before taking payments. A static website alone does not guarantee approval.

## Payments

This project deliberately does not embed secret keys or implement client-side payment verification. It is designed to use a hosted payment link per book. Create those links only through a gateway account approved for your actual digital-book business, then paste the public checkout URLs into `src/books.js`. Never put secret API keys in frontend code.

## Policies

The policy dialogs are starter copy, not legal advice. Adapt them to the actual business entity, collection practices, delivery process and refund obligations before launch. Do not use a blanket “no refunds” statement where it would conflict with applicable law or gateway rules.
