import { Complaint, User } from '../types';
import {
  getStoredComplaints,
  getStoredSession,
  getStoredUsers,
  isDemoInitializedFlag,
  isStorageAvailable,
  saveStoredComplaints,
  saveStoredSession,
  saveStoredUsers,
  setDemoInitializedFlag,
} from './storage';

export const DEMO_ADMIN_ID = 'demo-admin-1';
export const DEMO_CITIZEN_ID = 'demo-citizen-1';
export const DEMO_CITIZEN_2_ID = 'demo-citizen-2';

export function getSeedUsers(): User[] {
  return [
    {
      id: DEMO_ADMIN_ID,
      name: 'Arjun Rao',
      email: 'admin@svara.demo',
      password: 'Admin123!',
      role: 'admin',
      createdAt: '2026-11-15T09:00:00.000Z',
      isDemo: true,
    },
    {
      id: DEMO_CITIZEN_ID,
      name: 'Priya Sharma',
      email: 'citizen@svara.demo',
      password: 'Citizen123!',
      role: 'citizen',
      createdAt: '2026-11-16T10:30:00.000Z',
      isDemo: true,
    },
    {
      id: DEMO_CITIZEN_2_ID,
      name: 'Meera Nair',
      email: 'meera@svara.demo',
      password: 'Citizen123!',
      role: 'citizen',
      createdAt: '2026-11-18T14:15:00.000Z',
      isDemo: true,
    },
  ];
}

export function getSeedComplaints(): Complaint[] {
  return [
    {
      id: 'demo-complaint-1',
      ticketId: 'SV-2026-0001',
      ownerId: DEMO_CITIZEN_ID,
      ownerName: 'Priya Sharma',
      ownerEmail: 'citizen@svara.demo',
      category: 'Road Damage / Pothole',
      title: 'Pothole near Koramangala 5th Cross',
      description:
        'Deep pothole on the main carriageway near Koramangala 5th Cross bus stop causing sudden braking for two-wheelers.',
      location: '5th Cross, Koramangala, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6245,
      severity: 'High',
      status: 'Submitted',
      createdAt: '2026-11-28T08:45:00.000Z',
      updatedAt: '2026-11-28T08:45:00.000Z',
      statusHistory: [
        {
          status: 'Submitted',
          timestamp: '2026-11-28T08:45:00.000Z',
          note: 'Complaint registered successfully',
        },
      ],
      isDemo: true,
    },
    {
      id: 'demo-complaint-2',
      ticketId: 'SV-2026-0002',
      ownerId: DEMO_CITIZEN_ID,
      ownerName: 'Priya Sharma',
      ownerEmail: 'citizen@svara.demo',
      category: 'Garbage / Waste',
      title: 'Garbage overflow near Indiranagar',
      description:
        'Community waste bin near the 100 Feet Road park in Indiranagar has been overflowing for three days.',
      location: '12th Main, Indiranagar, Bengaluru',
      latitude: 12.9784,
      longitude: 77.6408,
      severity: 'Medium',
      status: 'In Progress',
      createdAt: '2026-11-25T11:20:00.000Z',
      updatedAt: '2026-11-27T15:10:00.000Z',
      resolutionNote: 'Sanitation collection vehicle scheduled for immediate clearance.',
      statusHistory: [
        {
          status: 'Submitted',
          timestamp: '2026-11-25T11:20:00.000Z',
          note: 'Complaint registered successfully',
        },
        {
          status: 'Acknowledged',
          timestamp: '2026-11-26T09:15:00.000Z',
          note: 'Reviewed by ward sanitation officer.',
        },
        {
          status: 'In Progress',
          timestamp: '2026-11-27T15:10:00.000Z',
          note: 'Sanitation collection vehicle scheduled for immediate clearance.',
        },
      ],
      isDemo: true,
    },
    {
      id: 'demo-complaint-3',
      ticketId: 'SV-2026-0003',
      ownerId: DEMO_CITIZEN_ID,
      ownerName: 'Priya Sharma',
      ownerEmail: 'citizen@svara.demo',
      category: 'Streetlight',
      title: 'Broken streetlight near Jayanagar 4th Block',
      description:
        'Streetlight pole outside the corner grocery store in Jayanagar 4th Block has been dark for a week.',
      location: '11th Main, Jayanagar 4th Block, Bengaluru',
      latitude: 12.925,
      longitude: 77.5938,
      severity: 'Medium',
      status: 'Acknowledged',
      createdAt: '2026-11-23T19:05:00.000Z',
      updatedAt: '2026-11-24T10:30:00.000Z',
      resolutionNote: 'Logged with the electrical maintenance queue for lamp replacement.',
      statusHistory: [
        {
          status: 'Submitted',
          timestamp: '2026-11-23T19:05:00.000Z',
          note: 'Complaint registered successfully',
        },
        {
          status: 'Acknowledged',
          timestamp: '2026-11-24T10:30:00.000Z',
          note: 'Logged with the electrical maintenance queue for lamp replacement.',
        },
      ],
      isDemo: true,
    },
    {
      id: 'demo-complaint-4',
      ticketId: 'SV-2026-0004',
      ownerId: DEMO_CITIZEN_ID,
      ownerName: 'Priya Sharma',
      ownerEmail: 'citizen@svara.demo',
      category: 'Drainage / Sewage',
      title: 'Blocked drainage near HSR Layout',
      description:
        'Stormwater drain near Sector 2 in HSR Layout is clogged with silt, causing waterlogging along the footpath.',
      location: '27th Main, HSR Layout Sector 2, Bengaluru',
      latitude: 12.9121,
      longitude: 77.6446,
      severity: 'High',
      status: 'Resolved',
      createdAt: '2026-11-19T07:50:00.000Z',
      updatedAt: '2026-11-22T16:40:00.000Z',
      resolutionNote: 'Drainage line desilted and stormwater flow restored.',
      statusHistory: [
        {
          status: 'Submitted',
          timestamp: '2026-11-19T07:50:00.000Z',
          note: 'Complaint registered successfully',
        },
        {
          status: 'Acknowledged',
          timestamp: '2026-11-19T12:00:00.000Z',
          note: 'Assigned to stormwater drainage unit.',
        },
        {
          status: 'In Progress',
          timestamp: '2026-11-21T09:30:00.000Z',
          note: 'Jetting and desilting crew on site.',
        },
        {
          status: 'Resolved',
          timestamp: '2026-11-22T16:40:00.000Z',
          note: 'Drainage line desilted and stormwater flow restored.',
        },
      ],
      isDemo: true,
    },
    {
      id: 'demo-complaint-5',
      ticketId: 'SV-2026-0005',
      ownerId: DEMO_CITIZEN_2_ID,
      ownerName: 'Meera Nair',
      ownerEmail: 'meera@svara.demo',
      category: 'Water Leakage',
      title: 'Water leakage near Whitefield',
      description:
        'Continuous clean water leakage from an underground supply valve near ITPL Main Road in Whitefield.',
      location: 'ITPL Main Road, Whitefield, Bengaluru',
      latitude: 12.9698,
      longitude: 77.75,
      severity: 'Medium',
      status: 'Submitted',
      createdAt: '2026-11-29T06:30:00.000Z',
      updatedAt: '2026-11-29T06:30:00.000Z',
      statusHistory: [
        {
          status: 'Submitted',
          timestamp: '2026-11-29T06:30:00.000Z',
          note: 'Complaint registered successfully',
        },
      ],
      isDemo: true,
    },
  ];
}

export function initializeDemoData(): void {
  if (!isStorageAvailable()) return;
  if (isDemoInitializedFlag()) return;

  const existingUsers = getStoredUsers();
  const seedUsers = getSeedUsers();
  const mergedUsers = [...existingUsers];

  for (const seedUser of seedUsers) {
    if (!mergedUsers.some((u) => u.email.toLowerCase() === seedUser.email.toLowerCase())) {
      mergedUsers.push(seedUser);
    }
  }
  saveStoredUsers(mergedUsers);

  const existingComplaints = getStoredComplaints();
  const seedComplaints = getSeedComplaints();
  const mergedComplaints = [...existingComplaints];

  for (const seedComplaint of seedComplaints) {
    if (!mergedComplaints.some((c) => c.ticketId === seedComplaint.ticketId)) {
      mergedComplaints.push(seedComplaint);
    }
  }
  saveStoredComplaints(mergedComplaints);
  setDemoInitializedFlag(true);
}

export function resetDemoData(): { preservedUserCount: number; preservedComplaintCount: number } {
  if (!isStorageAvailable()) {
    throw new Error('Cannot reset demo data because localStorage is unavailable.');
  }

  const seedUsers = getSeedUsers();
  const seedUserEmails = new Set(seedUsers.map((u) => u.email.toLowerCase()));
  const seedUserIds = new Set(seedUsers.map((u) => u.id));

  // Preserve newly registered non-demo users
  const existingUsers = getStoredUsers();
  const customUsers = existingUsers.filter(
    (u) => !u.isDemo && !seedUserEmails.has(u.email.toLowerCase()) && !seedUserIds.has(u.id)
  );
  saveStoredUsers([...seedUsers, ...customUsers]);

  // Preserve non-demo complaints belonging to non-demo users, reset all demo complaints
  const existingComplaints = getStoredComplaints();
  const customComplaints = existingComplaints.filter((c) => !c.isDemo);
  const seedComplaints = getSeedComplaints();
  saveStoredComplaints([...seedComplaints, ...customComplaints]);

  // Keep session valid if logged in user still exists
  const currentSession = getStoredSession();
  if (currentSession) {
    const allUsers = [...seedUsers, ...customUsers];
    const matchingUser = allUsers.find((u) => u.id === currentSession.userId);
    if (!matchingUser) {
      saveStoredSession(null);
    }
  }

  setDemoInitializedFlag(true);

  return {
    preservedUserCount: customUsers.length,
    preservedComplaintCount: customComplaints.length,
  };
}
