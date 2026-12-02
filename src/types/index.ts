export type ShippingMethod = "AIR" | "SEA";

export type PackageStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "In Transit"
  | "Arrived"
  | "Delivered"
  | "Cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  country: string;
  role: "customer" | "admin";
  createdAt: string;
}

export interface PackageDimensions {
  length: number;
  width: number;
  height: number;
  unit: "cm";
}

export interface ShipmentEvent {
  date: string;
  location: string;
  description: string;
  status: PackageStatus;
}

export interface CargoPackage {
  id: string;
  trackingNumber: string;
  customerId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  receiverName: string;
  receiverEmail: string;
  receiverPhone: string;
  origin: string;
  destination: string;
  method: ShippingMethod;
  description: string;
  weight: number;
  dimensions: PackageDimensions;
  specialInstructions: string;
  status: PackageStatus;
  estimatedCost: number;
  createdAt: string;
  estimatedDelivery: string;
  events: ShipmentEvent[];
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: "customer" | "admin";
  body: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  updatedAt: string;
  unread: number;
}
