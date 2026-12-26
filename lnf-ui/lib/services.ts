import api from "./api";
import type { AuthResponse, Document, ContactDetails, Location, DocumentType } from "@/types";

// Auth
export const login = (username: string, password: string) =>
  api.post<AuthResponse>("/authentication/login", { username, password });

export const signupFinder = (data: {
  username: string;
  email: string;
  phone: string;
  password: string;
}) => api.post("/authentication/user/signup", data);

export const signupSeeker = (data: {
  documentNo: string;
  docType: DocumentType;
  dob: string;
}) => api.post("/authentication/seeker/signup", data);

export const registerAdmin = (data: { username: string; password: string }) =>
  api.post("/authentication/admin/register", data);

export const deleteSelf = () => api.delete("/authentication/user/self-delete");

export const deleteUser = (username: string) =>
  api.delete("/authentication/admin/delete-user", { params: { username } });

// Documents
export const findDocument = (docType: DocumentType, documentNo: string) =>
  api.get<Document>("/document/find", { params: { docType, documentNo } });

export const captureDocument = (docType: DocumentType, data: Record<string, string>) =>
  api.post<Document>(`/document/capture`, data, { params: { docType } });

export const requestDocument = (documentNo: string, dob: string) =>
  api.post("/document/request", { documentNo, dob });

export const updateDocument = (documentNo: string, data: Record<string, string>) =>
  api.patch("/document/update-details", data, { params: { documentNo } });

export const deleteDocument = (documentNo: string) =>
  api.delete("/document/delete", { params: { documentNo } });

export const confirmDelivery = (documentNo: string) =>
  api.patch("/document/confirm-delivery", null, { params: { documentNo } });

export const confirmPickup = (documentNo: string) =>
  api.patch("/document/confirm-pickup", null, { params: { documentNo } });

export const setContact = (documentNo: string, data: ContactDetails) =>
  api.post("/document/set-contact", data, { params: { documentNo } });

export const setLocation = (documentNo: string, data: Location) =>
  api.post("/document/set-location", data, { params: { documentNo } });

export const updateLocation = (documentNo: string, data: Location) =>
  api.patch("/document/update-location", data, { params: { documentNo } });

export const findLocation = (docType: DocumentType, documentNo: string) =>
  api.get<Location>("/document/find-location", { params: { docType, documentNo } });
