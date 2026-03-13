/**
 * Request model for placing an order with complete details
 * Matches backend API: POST /api/order/place
 */
export interface PlaceOrderRequest {
  userId: number;               // ID of the customer placing the order
  addressId: number;            // ID of the delivery address
  paymentMethod: string | null; // Payment method: CASH, CARD, or UPI
  items: OrderItemRequest[];    // Array of order items (min 1 item)
}

/**
 * Individual order item in the PlaceOrderRequest
 */
export interface OrderItemRequest {
  productId: number;            // Product ID to order
  quantity: number;             // Quantity of the product
  price: number;                // Current price of the product
}
