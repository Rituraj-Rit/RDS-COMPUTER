import { isAssignedAdmin } from '../utils/adminAuthorization.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getVerifiedPrimaryEmail } from '../utils/clerk.js';
import { throwDatabaseError } from '../utils/database.js';

export function createRequireAdmin({ getAuthFn, clerk, db }) {
  return asyncHandler(async (req, res, next) => {
    const auth = getAuthFn(req);
    if (!auth?.isAuthenticated || !auth?.userId) {
      return res.status(401).json({ message: 'Sign in with Clerk to continue.' });
    }

    if (!/^Bearer\s+.+$/i.test(req.get('authorization') || '')) {
      return res.status(401).json({ message: 'A Clerk session token is required for admin access.' });
    }

    let user;
    try {
      user = await clerk.users.getUser(auth.userId);
    } catch (error) {
      if (error?.status === 404) {
        return res.status(401).json({ message: 'Invalid or expired Clerk session. Please sign in again.' });
      }
      throw error;
    }

    const verifiedPrimaryEmail = getVerifiedPrimaryEmail(user);
    if (!verifiedPrimaryEmail) {
      return res.status(403).json({
        message: 'Access denied. The Clerk account has no verified primary email.'
      });
    }

    const { data: admin, error } = await db
      .from('admin_settings')
      .select('id,admin_email,created_at')
      .eq('id', 1)
      .maybeSingle();
    throwDatabaseError(error);

    if (!isAssignedAdmin(admin, verifiedPrimaryEmail)) {
      return res.status(403).json({
        message: 'Access denied. Only the authorized administrator account in Supabase can access this console.'
      });
    }

    req.admin = admin;
    req.adminSupabase = db;
    req.clerkUserId = auth.userId;
    req.clerkUser = user;
    req.verifiedAdminEmail = verifiedPrimaryEmail;
    next();
  });
}
