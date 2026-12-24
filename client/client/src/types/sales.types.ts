
export type PaymentMethod = "CASH" | "CARD";

export interface SaleCustomer {
  firstName: string;
  lastName: string;
  phone: string;
}

export interface SaleItemInput {
  productId: string;
  quantity: number;
}

export interface CreateSalePayload {
  customer: SaleCustomer;
  items: SaleItemInput[];
  amountReceived: number;
  paymentMethod: PaymentMethod;
}

export interface SaleItem {
  product: string;
  label: string;
  quantity: number;
  unit: "PIECE" | "KG";
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  _id: string;
  customer: SaleCustomer;
  items: SaleItem[];
  total: number;
  amountReceived: number;
  changeDue: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
}
