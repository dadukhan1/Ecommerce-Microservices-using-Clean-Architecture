export type OrderStatus = 'Pending' | 'Paid' | 'Failed' | 'Cancelled' | string;

export interface IOrder {
  id: number;
  userName: string;
  totalPrice: number;
  firstName: string;
  lastName: string;
  emailAddress: string;
  addressLine: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  status?: OrderStatus;
  createdAt?: string;
}