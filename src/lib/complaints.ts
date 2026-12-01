import {
  Complaint,
  ComplaintSeverity,
  ComplaintStatus,
  User,
} from '../types';
import {
  getStoredComplaints,
  isStorageAvailable,
  saveStoredComplaints,
} from './storage';

export interface CreateComplaintInput {
  owner: User;
  category: string;
  title: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  severity: ComplaintSeverity;
  additionalNotes?: string;
}

export function generateUniqueTicketId(existingComplaints: Complaint[]): string {
  const year = new Date().getFullYear();
  const prefix = `SV-${year}-`;
  let maxSeq = 0;

  for (const c of existingComplaints) {
    if (c.ticketId.startsWith(prefix)) {
      const numPart = Number.parseInt(c.ticketId.slice(prefix.length), 10);
      if (!Number.isNaN(numPart) && numPart > maxSeq) {
        maxSeq = numPart;
      }
    }
  }

  let nextSeq = maxSeq + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  const existingSet = new Set(existingComplaints.map((c) => c.ticketId.toUpperCase()));
  while (existingSet.has(candidate.toUpperCase())) {
    nextSeq += 1;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }

  return candidate;
}

export function createComplaint(input: CreateComplaintInput): Complaint {
  if (!isStorageAvailable()) {
    throw new Error('Browser localStorage is unavailable. Unable to save complaint.');
  }

  const category = input.category.trim();
  const title = input.title.trim();
  const description = input.description.trim();
  const location = input.location.trim();

  if (!category || !title || !description || !location) {
    throw new Error(
      'Category, title, description, and location are all required before submitting.'
    );
  }

  const existing = getStoredComplaints();
  const now = new Date().toISOString();
  const ticketId = generateUniqueTicketId(existing);

  const newComplaint: Complaint = {
    id: `complaint-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ticketId,
    ownerId: input.owner.id,
    ownerName: input.owner.name,
    ownerEmail: input.owner.email,
    category,
    title,
    description,
    location,
    latitude: input.latitude,
    longitude: input.longitude,
    severity: input.severity,
    status: 'Submitted',
    createdAt: now,
    updatedAt: now,
    additionalNotes: input.additionalNotes?.trim() || undefined,
    statusHistory: [
      {
        status: 'Submitted',
        timestamp: now,
        note: 'Complaint registered successfully',
      },
    ],
    isDemo: false,
  };

  saveStoredComplaints([newComplaint, ...existing]);
  return newComplaint;
}

export function getAllComplaintsSorted(): Complaint[] {
  return [...getStoredComplaints()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getComplaintsForCitizen(userId: string): Complaint[] {
  return getAllComplaintsSorted().filter((c) => c.ownerId === userId);
}

export function getComplaintById(id: string): Complaint | undefined {
  return getStoredComplaints().find((c) => c.id === id || c.ticketId === id);
}

export function findComplaintByTicketId(
  ticketId: string,
  user: User
): { complaint?: Complaint; error?: string } {
  const clean = ticketId.trim().toUpperCase();
  if (!clean) {
    return { error: 'Please enter a ticket ID such as SV-2026-0001.' };
  }

  if (!/^SV-\d{4}-\d{4}$/.test(clean)) {
    return {
      error: 'Invalid ticket ID format. Expected format is SV-YYYY-NNNN (e.g., SV-2026-0001).',
    };
  }

  const all = getStoredComplaints();
  const match = all.find((c) => c.ticketId.toUpperCase() === clean);

  if (!match) {
    return { error: `No complaint found with ticket ID ${clean}.` };
  }

  if (user.role === 'citizen' && match.ownerId !== user.id) {
    return {
      error: `Complaint ${clean} does not belong to your account. Citizens can only track their own complaints.`,
    };
  }

  return { complaint: match };
}

export function updateComplaintStatus(params: {
  complaintId: string;
  status: ComplaintStatus;
  resolutionNote?: string;
}): Complaint {
  if (!isStorageAvailable()) {
    throw new Error('Browser localStorage is unavailable. Unable to update status.');
  }

  const complaints = getStoredComplaints();
  const index = complaints.findIndex((c) => c.id === params.complaintId);
  if (index === -1) {
    throw new Error('Complaint record could not be found.');
  }

  const current = complaints[index];
  const now = new Date().toISOString();
  const noteText =
    params.resolutionNote?.trim() ||
    `Status updated to ${params.status} by civic administrator.`;

  const updated: Complaint = {
    ...current,
    status: params.status,
    updatedAt: now,
    resolutionNote: params.resolutionNote?.trim()
      ? params.resolutionNote.trim()
      : current.resolutionNote,
    statusHistory: [
      ...current.statusHistory,
      {
        status: params.status,
        timestamp: now,
        note: noteText,
      },
    ],
  };

  const next = [...complaints];
  next[index] = updated;
  saveStoredComplaints(next);
  return updated;
}

export function computeComplaintStats(complaints: Complaint[]) {
  const total = complaints.length;
  const submitted = complaints.filter((c) => c.status === 'Submitted').length;
  const acknowledged = complaints.filter((c) => c.status === 'Acknowledged').length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;
  const active = total - resolved;
  const resolvedPercentage = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const byCategory: Record<string, number> = {};
  const bySeverity: Record<ComplaintSeverity, number> = {
    High: 0,
    Medium: 0,
    Low: 0,
  };

  for (const c of complaints) {
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    bySeverity[c.severity] = (bySeverity[c.severity] || 0) + 1;
  }

  return {
    total,
    submitted,
    acknowledged,
    inProgress,
    resolved,
    active,
    resolvedPercentage,
    byCategory,
    bySeverity,
  };
}
