export interface Address {
  id: number;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber: string;
  addressType: string;
  isDefault: boolean;
}
