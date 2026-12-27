import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const BusinessProfileContext = createContext({
  businessProfile: null,
  loading: true,
  refreshBusinessProfile: async () => {},
});

export function formatBusinessAddress(profile) {
  if (!profile) return '';
  const line1 = [profile.address, profile.landmark].filter(Boolean).join(', ');
  const cityStatePin = [profile.city, profile.state, profile.pinCode].filter(Boolean).join(', ');
  return [line1, cityStatePin, profile.country].filter(Boolean).join(' · ');
}

export function formatBusinessHours(profile) {
  if (!profile) return '';
  const hours =
    profile.openingTime && profile.closingTime
      ? `${profile.openingTime} – ${profile.closingTime}`
      : profile.openingTime || profile.closingTime || '';
  if (hours && profile.weeklyHoliday) {
    return `${hours} (Closed: ${profile.weeklyHoliday})`;
  }
  return hours || (profile.weeklyHoliday ? `Closed: ${profile.weeklyHoliday}` : '');
}

export function BusinessProfileProvider({ children }) {
  const [businessProfile, setBusinessProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshBusinessProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/business-profile');
      setBusinessProfile(data || null);
    } catch {
      // Keep previous or null state if unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBusinessProfile();
  }, [refreshBusinessProfile]);

  const value = useMemo(
    () => ({ businessProfile, loading, refreshBusinessProfile }),
    [businessProfile, loading, refreshBusinessProfile]
  );

  return (
    <BusinessProfileContext.Provider value={value}>
      {children}
    </BusinessProfileContext.Provider>
  );
}

export function useBusinessProfile() {
  return useContext(BusinessProfileContext);
}
