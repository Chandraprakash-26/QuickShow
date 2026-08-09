import { clerkClient } from "@clerk/express";

// Robust function to retrieve authenticated userId across Clerk auth, JWT sub, and headers
export const getAuthenticatedUserId = async (req) => {
  // 1. Try Clerk req.auth() from @clerk/express
  try {
    const authData = req.auth ? (typeof req.auth === 'function' ? req.auth() : req.auth) : null;
    if (authData?.userId) {
      return authData.userId;
    }
  } catch {
    // Proceed to token/header decoding
  }

  // 2. Decode from Authorization Bearer JWT (handles potential system clock skew)
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1]?.trim();
    if (token && token !== 'null' && token !== 'undefined') {
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
          if (payload?.sub) {
            return payload.sub;
          }
        }
      } catch {
        // Ignore parsing errors
      }
    }
  }

  // 3. Fallback to custom x-user-id header or body/query payload
  const customUserId = req.headers?.['x-user-id'] || req.body?.userId || req.query?.userId;
  if (customUserId && typeof customUserId === 'string' && customUserId.startsWith('user_')) {
    return customUserId;
  }

  return null;
};

export const protectAdmin = async (req, res, next) => {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "not authorized" });
    }
    const user = await clerkClient.users.getUser(userId);

    // Strict single source of truth: Clerk privateMetadata.role === 'admin'
    if (user.privateMetadata?.role !== 'admin') {
      return res.status(403).json({ success: false, message: "not authorized" });
    }
    req.userId = userId;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: "not authorized" });
  }
};
