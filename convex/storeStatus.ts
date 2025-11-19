import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getStoreStatuses = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("stores").collect();
  },
});

export const updateStoreStatus = mutation({
  args: {
    storeId: v.string(),
    name: v.string(),
    success: v.boolean(),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, { storeId, name, success, errorMessage }) => {
    const now = Date.now();

    const existing = await ctx.db
      .query("stores")
      .withIndex("byStoreId", (q) => q.eq("storeId", storeId))
      .first();

    const computeNextRate = (prev: number | undefined, success: boolean) => {
      const base = prev ?? 80;
      const delta = success ? 5 : -10;
      const next = base + delta;
      return Math.max(0, Math.min(100, next));
    };

    const status = success ? "active" : "error";

    if (!existing) {
      await ctx.db.insert("stores", {
        storeId,
        name,
        status,
        lastCheckedAt: now,
        successRate: computeNextRate(undefined, success),
        recentError: success ? undefined : errorMessage,
      });
      return;
    }

    await ctx.db.patch(existing._id, {
      status,
      lastCheckedAt: now,
      successRate: computeNextRate(existing.successRate, success),
      recentError: success ? undefined : errorMessage,
    });
  },
});
