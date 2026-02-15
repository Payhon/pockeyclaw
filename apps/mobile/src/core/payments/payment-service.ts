// Minimal placeholder type, will be fully defined by the payments implementation module.
export type ProductOffering = {
  id: string;
  priceString: string;
};

export interface PaymentService {
  fetchProductOfferings(
    configType: 'local' | 'remote',
  ): Promise<ProductOffering[]>;
  purchaseProduct(
    productId: string,
    offeringIdentifier?: string,
    onConsumablePurchase?: (details: {
      productId: string;
      quantity: number;
    }) => Promise<void>,
  ): Promise<{ success: boolean; error?: string; customerInfo?: any }>;
  getUserSubscriptionStatus(
    entitlementId: string,
  ): Promise<{ isActive: boolean; details?: any }>;
  restorePurchases(): Promise<{
    success: boolean;
    error?: string;
    restoredEntitlements?: string[];
  }>;
  recordConsumablePurchase(details: {
    productId: string;
    quantity: number;
    transactionDetails: any;
  }): Promise<{ success: boolean; error?: string }>;
}
