import type { CreateCheckoutArgs, CreateCheckoutResult, PaymentProcessor } from "./paymentProcessor.js";

export class MockPaymentProcessor implements PaymentProcessor {
  async createCheckout(args: CreateCheckoutArgs): Promise<CreateCheckoutResult> {
    return {
      checkout_url: `https://pay.example/checkout/${encodeURIComponent(args.payment_request_id)}`
    };
  }
}

