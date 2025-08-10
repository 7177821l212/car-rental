export interface Car {
  id: number;
  carName: string;
  carNumber: string;
  carType: string;
  seats: number;
  transmission: string;
  fuelType: string;
  color?: string;
  mileage?: string;
  year?: number;
  pricePerDay: number;
  imageUrl?: string;
  status: string;
  lastMaintenance?: string;
  insuranceExpiry?: string;
  totalTrips: number;
  thumbnail?: string;
  features?: string[];
}