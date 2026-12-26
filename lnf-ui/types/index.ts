export type Role = "FINDER" | "SEEKER" | "ADMIN";

export type DocumentType =
  | "NATIONAL_ID"
  | "PASSPORT"
  | "BIRTH_CERTIFICATE"
  | "EDUCATION_CERTIFICATE"
  | "HEALTH_CARD"
  | "OTHER";

export type DocumentStatus =
  | "FOUND"
  | "PENDING"
  | "DELIVERED"
  | "RETURNED"
  | "PICKED_UP"
  | "LOST";

export interface User {
  id: number;
  username: string;
  email?: string;
  phone?: string;
  role: Role;
  createdAt?: string;
}

export interface Document {
  id: number;
  documentNo: string;
  docType: DocumentType;
  status: DocumentStatus;
  finderUsername?: string;
  seekerUsername?: string;
  hasContact: boolean;
  hasLocation: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactDetails {
  name: string;
  phone: string;
  email?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  description?: string;
}

export interface AuthResponse {
  token: string;
  role: Role;
  username: string;
}

export interface ApiError {
  message: string;
  status: number;
}
