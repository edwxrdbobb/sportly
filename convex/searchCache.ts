import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCachedSearch = query({
  args: {
    query: v.string(),
    category: v.string(),
    priceMin: v.number(),
    priceMax: v.number(),
    stores: v.array(v.string()),
    gender: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const rows = await ctx.db
      .query("searchCache")
      .withIndex("byQueryWithFilters", (q) =>
        q
          .eq("query", args.query)
          .eq("category", args.category)
          .eq("priceMin", args.priceMin)
          .eq("priceMax", args.priceMax)
          .eq("gender", args.gender),
      )
      .collect();

    const matching = rows.find((row) => {
      if (row.expiresAt <= now) return false;
      if (row.stores.length !== args.stores.length) return false;
      const setA = new Set(row.stores);
      return args.stores.every((s) => setA.has(s));
    });

    if (!matching) return null;

    return {
      products: matching.products,
      totalCount: matching.totalCount,
    };
  },
});

export const upsertSearchCache = mutation({
  args: {
    query: v.string(),
    category: v.string(),
    priceMin: v.number(),
    priceMax: v.number(),
    stores: v.array(v.string()),
    gender: v.string(),
    products: v.array(v.any()),
    totalCount: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const ttlMs = 30 * 60 * 1000; // 30 minutes

    const rows = await ctx.db
      .query("searchCache")
      .withIndex("byQueryWithFilters", (q) =>
        q
          .eq("query", args.query)
          .eq("category", args.category)
          .eq("priceMin", args.priceMin)
          .eq("priceMax", args.priceMax)
          .eq("gender", args.gender),
      )
      .collect();

    for (const row of rows) {
      await ctx.db.delete(row._id);
    }

    await ctx.db.insert("searchCache", {
      ...args,
      createdAt: now,
      expiresAt: now + ttlMs,
    });
  },
});
