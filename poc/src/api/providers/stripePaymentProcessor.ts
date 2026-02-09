import Stripe from "stripe";
import type { CreateCheckoutArgs, CreateCheckoutResult, PaymentProcessor } from "./paymentProcessor.js";

export class StripePaymentProcessor implements PaymentProcessor {
  private readonly stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey, { apiVersion: "2024-06-20" });
  }

  async createCheckout(args: CreateCheckoutArgs): Promise<CreateCheckoutResult> {
    const successUrl = process.env.STRIPE_SUCCESS_URL ?? "https://example.com/success";
    const cancelUrl = process.env.STRIPE_CANCEL_URL ?? "https://example.com/cancel";

    const session = await this.stripe.checkout.sessions.create({
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(args.amount_usd * 100),
            product_data: {
              name: `Agent payment: ${args.merchant}`,
              description: args.reason
            }
          }
        }
      ],
      metadata: {
        payment_request_id: args.payment_request_id,
        merchant: args.merchant
      }
    });

    if (!session.url) throw new Error("Stripe checkout session missing URL.");
    return { checkout_url: session.url };
  }
}

