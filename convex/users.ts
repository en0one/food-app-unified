import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get user by Clerk ID
export const getByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
  },
});

// Get or create user
export const getOrCreate = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Try to find existing user
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      return existing;
    }

    // Create new user
    const now = Date.now();
    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      avatar: args.avatar,
      preferences: {
        dietaryRestrictions: [],
        preferredCuisines: [],
        allergies: [],
      },
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(userId);
  },
});

// Update user preferences
export const updatePreferences = mutation({
  args: {
    clerkId: v.string(),
    preferences: v.object({
      dietaryRestrictions: v.optional(v.array(v.string())),
      preferredCuisines: v.optional(v.array(v.string())),
      allergies: v.optional(v.array(v.string())),
      preferredDifficulty: v.optional(v.union(v.literal("fácil"), v.literal("medio"), v.literal("difícil"))),
      maxPrepTime: v.optional(v.number()),
      favoriteCategories: v.optional(v.array(v.string())),
      preferredOrigins: v.optional(v.array(v.string())),
      spiceTolerance: v.optional(v.union(v.literal("bajo"), v.literal("medio"), v.literal("alto"))),
    }),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      preferences: { ...user.preferences, ...args.preferences },
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    clerkId: v.string(),
    name: v.optional(v.string()),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const updates: Record<string, unknown> = {
      updatedAt: Date.now(),
    };
    if (args.name !== undefined) updates.name = args.name;
    if (args.avatar !== undefined) updates.avatar = args.avatar;

    await ctx.db.patch(user._id, updates);

    return await ctx.db.get(user._id);
  },
});
