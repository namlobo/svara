import { beforeEach, describe, expect, it } from 'vitest';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerCitizen,
  updateUserName,
} from '../auth';
import { classifyComplaint } from '../classification';
import {
  computeComplaintStats,
  createComplaint,
  findComplaintByTicketId,
  getAllComplaintsSorted,
  getComplaintsForCitizen,
  updateComplaintStatus,
} from '../complaints';
import { initializeDemoData, resetDemoData } from '../demoData';
import {
  buildStatusSpokenMessage,
  buildSubmissionSpokenMessage,
  extractTicketIdFromSpeech,
} from '../speech';
import { STORAGE_KEYS } from '../storage';

describe('SVARA Core Workflows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    initializeDemoData();
  });

  it('initializes 5 demo complaints without duplicating on refresh', () => {
    const firstLoad = getAllComplaintsSorted();
    expect(firstLoad).toHaveLength(5);

    // Simulate page refresh calling initializeDemoData again
    initializeDemoData();
    const secondLoad = getAllComplaintsSorted();
    expect(secondLoad).toHaveLength(5);
    expect(window.localStorage.getItem(STORAGE_KEYS.DEMO_INITIALIZED)).toBe('true');
  });

  it('classifies civic issues deterministically and suggests severity & titles', () => {
    const pothole = classifyComplaint(
      "There is a large pothole near the bus stop on 5th Cross in Koramangala. It's dangerous for bikes."
    );
    expect(pothole.category).toBe('Road Damage / Pothole');
    expect(pothole.severity).toBe('High');
    expect(pothole.title.toLowerCase()).toContain('pothole');
    expect(pothole.suggestedLocation?.area).toBe('Koramangala');

    const garbage = classifyComplaint(
      'Garbage has been overflowing near the park in Indiranagar for the past three days.'
    );
    expect(garbage.category).toBe('Garbage / Waste');
    expect(garbage.severity).toBe('Medium');

    const streetlight = classifyComplaint(
      'The streetlight near my house in Jayanagar has not been working for a week.'
    );
    expect(streetlight.category).toBe('Streetlight');
    expect(streetlight.severity).toBe('Medium');

    const water = classifyComplaint(
      'There is water leaking from a pipe near HSR Layout.'
    );
    expect(water.category).toBe('Water Leakage');

    const drainage = classifyComplaint(
      'Blocked drain causing flooding near the main junction.'
    );
    expect(drainage.category).toBe('Drainage / Sewage');
    expect(drainage.severity).toBe('High');

    const other = classifyComplaint('Need a speed breaker near the school gate.');
    expect(other.category).toBe('Other Civic Issue');
  });

  it('handles citizen registration, validation errors, and login/logout', () => {
    const badEmail = loginUser('not-an-email', '123456');
    expect(badEmail.success).toBe(false);

    const wrongPass = loginUser('citizen@svara.demo', 'WrongPass!');
    expect(wrongPass.success).toBe(false);

    const dupReg = registerCitizen({
      name: 'Duplicate',
      email: 'citizen@svara.demo',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    });
    expect(dupReg.success).toBe(false);

    const mismatch = registerCitizen({
      name: 'Rohan',
      email: 'rohan@example.com',
      password: 'Password1!',
      confirmPassword: 'Password2!',
    });
    expect(mismatch.success).toBe(false);

    const reg = registerCitizen({
      name: 'Rohan Verma',
      email: 'rohan@example.com',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    });
    expect(reg.success).toBe(true);
    expect(reg.user?.role).toBe('citizen');
    expect(getCurrentUser()?.email).toBe('rohan@example.com');

    const renamed = updateUserName(reg.user!.id, 'Rohan V.');
    expect(renamed.success).toBe(true);
    expect(getCurrentUser()?.name).toBe('Rohan V.');

    logoutUser();
    expect(getCurrentUser()).toBeNull();
  });

  it('executes the full Section 33 End-to-End Demo Scenario', () => {
    // Step 2: Citizen logs in
    const citizenLogin = loginUser('citizen@svara.demo', 'Citizen123!');
    expect(citizenLogin.success).toBe(true);
    expect(citizenLogin.user?.role).toBe('citizen');

    // Step 4-6: Classify sample complaint
    const transcript =
      "There is a large pothole near the bus stop on 5th Cross in Koramangala. It's dangerous for bikes.";
    const classified = classifyComplaint(transcript);
    expect(classified.category).toBe('Road Damage / Pothole');
    expect(classified.severity).toBe('High');

    // Step 7-11: Submit complaint & verify ticket + spoken confirmation
    const created = createComplaint({
      owner: citizenLogin.user!,
      category: classified.category,
      title: classified.title,
      description: transcript,
      location: '5th Cross, Koramangala, Bengaluru',
      severity: classified.severity,
    });
    expect(created.ticketId).toMatch(/^SV-\d{4}-\d{4}$/);
    expect(created.status).toBe('Submitted');
    expect(created.statusHistory).toHaveLength(1);
    expect(buildSubmissionSpokenMessage(created.ticketId)).toContain(
      created.ticketId
    );

    // Step 12-13: Citizen logs out, Admin logs in
    logoutUser();
    const adminLogin = loginUser('admin@svara.demo', 'Admin123!');
    expect(adminLogin.success).toBe(true);
    expect(adminLogin.user?.role).toBe('admin');

    // Step 14-15: Admin updates status and adds note
    const updated = updateComplaintStatus({
      complaintId: created.id,
      status: 'In Progress',
      resolutionNote: 'Assigned to the road maintenance team for inspection.',
    });
    expect(updated.status).toBe('In Progress');
    expect(updated.statusHistory).toHaveLength(2);

    // Step 16-20: Admin logs out, Citizen logs in and retrieves + hears updated status
    logoutUser();
    const citizenRelogin = loginUser('citizen@svara.demo', 'Citizen123!');
    expect(citizenRelogin.success).toBe(true);

    const tracked = findComplaintByTicketId(created.ticketId, citizenRelogin.user!);
    expect(tracked.complaint?.status).toBe('In Progress');
    expect(tracked.complaint?.resolutionNote).toBe(
      'Assigned to the road maintenance team for inspection.'
    );

    const spokenStatus = buildStatusSpokenMessage(
      tracked.complaint!.ticketId,
      tracked.complaint!.status,
      tracked.complaint!.resolutionNote
    );
    expect(spokenStatus).toContain('In Progress');
    expect(spokenStatus).toContain(
      'Assigned to the road maintenance team for inspection.'
    );

    // Citizen cannot track another citizen's ticket
    const otherCitizenTicket = findComplaintByTicketId(
      'SV-2026-0005',
      citizenRelogin.user!
    );
    expect(otherCitizenTicket.complaint).toBeUndefined();
    expect(otherCitizenTicket.error).toBeTruthy();
  });

  it('extracts ticket IDs from speech and preserves custom user data on demo reset', () => {
    expect(extractTicketIdFromSpeech('SV 2026 0001')).toBe('SV-2026-0001');
    expect(extractTicketIdFromSpeech('check status for S V 2026 0003')).toBe(
      'SV-2026-0003'
    );

    const reg = registerCitizen({
      name: 'Custom Citizen',
      email: 'custom@example.com',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    });
    expect(reg.success).toBe(true);

    createComplaint({
      owner: reg.user!,
      category: 'Streetlight',
      title: 'Dark lane near metro',
      description: 'Streetlight off near metro station',
      location: 'MG Road, Bengaluru',
      severity: 'Medium',
    });

    const resetResult = resetDemoData();
    expect(resetResult.preservedUserCount).toBe(1);
    expect(resetResult.preservedComplaintCount).toBe(1);
    expect(getComplaintsForCitizen(reg.user!.id)).toHaveLength(1);
    expect(computeComplaintStats(getAllComplaintsSorted()).total).toBe(6);
  });
});
