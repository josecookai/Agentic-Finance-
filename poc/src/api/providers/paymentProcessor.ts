export type CreateCheckoutArgs = {
  payment_request_id: string;
  merchant: string;
  amount_usd: number;
  reason?: string;
};

export type CreateCheckoutResult = { checkout_url: string };

export interface PaymentProcessor {
  createCheckout(args: CreateCheckoutArgs): Promise<CreateCheckoutResult>;
}

