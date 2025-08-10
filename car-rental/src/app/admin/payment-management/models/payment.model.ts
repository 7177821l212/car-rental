export interface PaymentRecord {
  bookingId: string;
  customerName: string;
  carModel: string;
  status: 'Paid' | 'Pending' | 'Refunded';
  paidAmount: number;
  refundRequested: boolean;
  paymentDate: Date;
  refundReason?: string;
}