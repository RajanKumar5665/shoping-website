import { clerkClient, clerkMiddleware, getAuth } from "@clerk/express";
import { User } from "../models/user.model.js";

export const clerkEnabled = Boolean(process.env.CLERK_SECRET_KEY || process.env.CLERK_PUBLISHABLE_KEY);
if (clerkEnabled && (!process.env.CLERK_SECRET_KEY || !process.env.CLERK_PUBLISHABLE_KEY)) {
  throw new Error("Set both Clerk server keys before switching authentication");
}

export const verifySession = clerkEnabled ? clerkMiddleware({
  authorizedParties: [process.env.FRONTEND_URL || "http://localhost:5173"],
}) : null;

async function resolveUser(clerkId) {
  const existing = await User.findOne({ clerkId });
  if (existing) return existing;

  const profile = await clerkClient.users.getUser(clerkId);
  // Only a trusted Clerk import may link an existing customer or admin.
  if (profile.externalId) {
    if (!/^[a-f0-9]{24}$/i.test(profile.externalId)) return null;
    return User.findOneAndUpdate(
      { _id: profile.externalId, $or: [{ clerkId }, { clerkId: null }] },
      { $set: { clerkId } }, { new: true }
    );
  }
  const primary = profile.emailAddresses.find(email => email.id === profile.primaryEmailAddressId);
  if (primary?.verification?.status !== "verified") return null;
  const email = primary.emailAddress.toLowerCase();
  if (await User.exists({ email }).collation({ locale: "en", strength: 2 })) return null;
  return User.findOneAndUpdate({ clerkId }, {
    $setOnInsert: {
      clerkId, email, role: "user",
      userName: (profile.firstName || "Shopper") + "-" + clerkId.slice(-8),
    },
  }, { upsert: true, new: true });
}

export async function clerkAuth(req, res, next) {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ success: false, message: "Sign in required" });
    if (User.db.readyState !== 1) return res.status(503).json({ success: false, message: "Customer database unavailable" });
    const user = await resolveUser(userId);
    if (!user) return res.status(403).json({ success: false, message: "Account verification or migration required" });
    req.user = { userId: String(user._id), userName: user.userName, role: user.role };
    next();
  } catch {
    res.status(503).json({ success: false, message: "Could not load your customer account" });
  }
}
