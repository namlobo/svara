export type UserRole = 'citizen' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
  isDemo?: boolean;
}

export type ComplaintSeverity = 'Low' | 'Medium' | 'High';

export type ComplaintStatus =
  | 'Submitted'
  | 'Acknowledged'
  | 'In Progress'
  | 'Resolved';

export type ComplaintCategory =
  | 'Road Damage / Pothole'
  | 'Garbage / Waste'
  | 'Drainage / Sewage'
  | 'Streetlight'
  | 'Water Leakage'
  | 'Other Civic Issue';

export interface StatusHistoryEntry {
  status: ComplaintStatus;
  timestamp: string;
  note: string;
}

export interface Complaint {
  id: string;
  ticketId: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  category: ComplaintCategory | string;
  title: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  severity: ComplaintSeverity;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  resolutionNote?: string;
  additionalNotes?: string;
  statusHistory: StatusHistoryEntry[];
  isDemo?: boolean;
}

export interface Session {
  userId: string;
  email: string;
  role: UserRole;
  loggedInAt: string;
}

export interface UserSettings {
  voiceResponsesEnabled: boolean;
  speechLanguage: string;
  theme: 'light' | 'high-contrast';
}

export interface ClassificationResult {
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  title: string;
  confidence: 'high' | 'medium' | 'low';
  matchedKeywords: string[];
  suggestedLocation?: {
    area?: string;
    street?: string;
    landmark?: string;
  };
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}
