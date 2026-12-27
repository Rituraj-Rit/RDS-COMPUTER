import { clerkClient } from '@clerk/express';
import { supabase } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { mapAdminSettings, parseAdminSettingsInput } from '../utils/adminSettingsValidation.js';
import { mapPublicBusinessProfile, PUBLIC_BUSINESS_COLUMNS } from '../utils/publicBusinessProfile.js';
import { throwDatabaseError } from '../utils/database.js';

export const currentAdmin = asyncHandler(async (req, res) => {
  res.json({
    admin: {
      id: req.admin.id,
      name: 'Administrator',
      email: req.admin.admin_email
    }
  });
});

export const dashboard = asyncHandler(async (req, res) => {
  const { data, error } = await supabase.rpc('get_admin_dashboard_stats');
  throwDatabaseError(error);
  if (!data) throw new Error('Supabase returned no dashboard data.');
  res.json(data);
});

export const getPublicBusinessProfile = asyncHandler(async (req, res) => {
  const { data, error } = await supabase
    .from('admin_business_settings')
    .select(PUBLIC_BUSINESS_COLUMNS)
    .eq('id', 1)
    .maybeSingle();

  // If the table has not been migrated yet, return empty defaults cleanly
  if (error && ['PGRST205', 'PGRST204'].includes(error.code)) {
    return res.json(mapPublicBusinessProfile({}));
  }
  throwDatabaseError(error);
  res.json(mapPublicBusinessProfile(data || {}));
});

export const getAdminSettings = asyncHandler(async (req, res) => {
  const { data: row, error } = await req.adminSupabase
    .from('admin_business_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  throwDatabaseError(error);

  let activeSessions = [];
  if (req.clerkUserId) {
    try {
      const sessionPage = await clerkClient.sessions.getSessionList({
        userId: req.clerkUserId,
        status: 'active'
      });
      const list = Array.isArray(sessionPage?.data) ? sessionPage.data : [];
      activeSessions = list.map((s) => ({
        id: s.id,
        status: s.status,
        lastActiveAt: s.lastActiveAt,
        expireAt: s.expireAt,
        createdAt: s.createdAt,
        latestActivity: s.latestActivity
          ? {
              browserName: s.latestActivity.browserName || '',
              deviceType: s.latestActivity.deviceType || '',
              osName: s.latestActivity.osName || '',
              city: s.latestActivity.city || '',
              country: s.latestActivity.country || ''
            }
          : null
      }));
    } catch {
      activeSessions = [];
    }
  }

  const clerkUser = req.clerkUser || {};
  res.json({
    settings: mapAdminSettings(row || {}),
    account: {
      email: req.verifiedAdminEmail || req.admin.admin_email,
      emailVerified: true,
      twoFactorEnabled: Boolean(clerkUser.twoFactorEnabled),
      passwordEnabled: Boolean(clerkUser.passwordEnabled),
      lastSignInAt: clerkUser.lastSignInAt || null,
      activeSessions
    }
  });
});

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const input = parseAdminSettingsInput(req.body);
  const payload = { id: 1, ...input };
  if (req.clerkUserId) payload.clerk_user_id = req.clerkUserId;

  const { data, error } = await req.adminSupabase
    .from('admin_business_settings')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();
  throwDatabaseError(error);

  res.json({
    message: 'Admin profile & business settings saved.',
    settings: mapAdminSettings(data)
  });
});

export const signOutAllSessions = asyncHandler(async (req, res) => {
  if (!req.clerkUserId) {
    return res.status(401).json({ message: 'Authenticated Clerk session required.' });
  }
  const sessionPage = await clerkClient.sessions.getSessionList({
    userId: req.clerkUserId,
    status: 'active'
  });
  const list = Array.isArray(sessionPage?.data) ? sessionPage.data : [];
  await Promise.all(list.map((s) => clerkClient.sessions.revokeSession(s.id).catch(() => null)));

  res.json({
    message: 'Signed out from all active devices.',
    revokedCount: list.length
  });
});
