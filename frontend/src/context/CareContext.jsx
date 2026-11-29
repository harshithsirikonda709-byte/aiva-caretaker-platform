import { useMemo, useState } from 'react';
import {
  INITIAL_CAREGIVERS,
  INITIAL_CARE_LOGS,
  INITIAL_MEDICATIONS,
  INITIAL_RECIPIENTS,
  INITIAL_SHIFTS,
} from '../data/mockData';
import { CareContext } from './careContextInstance';

/**
 * Local UI state provider holding placeholder CareCircle data until backend
 * endpoints are connected through careService.
 */
export function CareProvider({ children }) {
  const [recipients, setRecipients] = useState(INITIAL_RECIPIENTS);
  const [caregivers, setCaregivers] = useState(INITIAL_CAREGIVERS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [medications, setMedications] = useState(INITIAL_MEDICATIONS);
  const [careLogs, setCareLogs] = useState(INITIAL_CARE_LOGS);
  const [searchQuery, setSearchQuery] = useState('');

  const addCareLog = (entry) => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: 'Just now',
      authorName: 'Clara Vance',
      flagged: false,
      ...entry,
    };
    setCareLogs((prev) => [newLog, ...prev]);
  };

  const toggleMedicationTaken = (medId) => {
    setMedications((prev) =>
      prev.map((item) =>
        item.id === medId ? { ...item, takenToday: !item.takenToday } : item,
      ),
    );
  };

  const addShift = (shift) => {
    const newShift = {
      id: `sh-${Date.now()}`,
      status: shift.caregiverName === 'Open Shift' ? 'Open' : 'Scheduled',
      ...shift,
    };
    setShifts((prev) => [newShift, ...prev]);
  };

  const claimShift = (shiftId, caregiverName = 'Clara Vance') => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? { ...shift, caregiverName, status: 'Scheduled' }
          : shift,
      ),
    );
  };

  const addRecipient = (recipient) => {
    const newRecipient = {
      id: `rec-${Date.now()}`,
      status: 'Stable',
      allergies: ['None reported'],
      nextVisit: 'Pending schedule',
      ...recipient,
    };
    setRecipients((prev) => [newRecipient, ...prev]);
  };

  const value = useMemo(
    () => ({
      recipients,
      caregivers,
      setCaregivers,
      shifts,
      medications,
      careLogs,
      searchQuery,
      setSearchQuery,
      addCareLog,
      toggleMedicationTaken,
      addShift,
      claimShift,
      addRecipient,
    }),
    [recipients, caregivers, shifts, medications, careLogs, searchQuery],
  );

  return <CareContext.Provider value={value}>{children}</CareContext.Provider>;
}
