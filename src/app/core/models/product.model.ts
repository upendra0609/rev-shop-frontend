export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  seller: {
    userId: number;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  quantity: number;
  seller: {
    id: number;
  };
}
