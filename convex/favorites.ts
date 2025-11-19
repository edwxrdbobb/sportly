import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const addFavorite = mutation({
  args: {
    userId: v.string(),
    productId: v.string(),
    title: v.string(),
    price: v.number(),
    currency: v.string(),
    imageUrl: v.string(),
    productUrl: v.string(),
    storeId: v.string(),
    storeName: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("favorites")
      .withIndex("byUserProduct", (q) =>
        q.eq("userId", args.userId).eq("productId", args.productId),
      )
      .first();

    if (existing) return;

    await ctx.db.insert("favorites", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const removeFavorite = mutation({
  args: {
    userId: v.string(),
    productId: v.string(),
  },
  handler: async (ctx, { userId, productId }) => {
    const existing = await ctx.db
      .query("favorites")
      .withIndex("byUserProduct", (q) =>
        q.eq("userId", userId).eq("productId", productId),
      )
      .first();

    if (!existing) return;

    await ctx.db.delete(existing._id);
  },
});

export const listFavorites = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, { userId }) => {
    const rows = await ctx.db
      .query("favorites")
      .withIndex("byUser", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return rows;
  },
});
