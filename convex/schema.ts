import { defineSchema, defineTable } from "convex/schema";
import { v } from "convex/values";

export default defineSchema({
  searchCache: defineTable({
    query: v.string(),
    category: v.string(),
    priceMin: v.number(),
    priceMax: v.number(),
    stores: v.array(v.string()),
    gender: v.string(),
    products: v.array(
      v.object({
        id: v.string(),
        title: v.string(),
        price: v.number(),
        currency: v.string(),
        imageUrl: v.string(),
        productUrl: v.string(),
        storeId: v.string(),
        storeName: v.string(),
        rating: v.optional(v.number()),
        reviewCount: v.optional(v.number()),
        inStock: v.boolean(),
        raw: v.optional(v.any()),
      }),
    ),
    totalCount: v.number(),
    createdAt: v.number(),
    expiresAt: v.number(),
  })
    .index("byQueryWithFilters", [
      "query",
      "category",
      "priceMin",
      "priceMax",
      "gender",
    ])
    .index("byExpiresAt", ["expiresAt"]),

  stores: defineTable({
    storeId: v.string(),
    name: v.string(),
    status: v.string(), // "active" | "inactive" | "error"
    lastCheckedAt: v.number(),
    successRate: v.number(), // 0-100
    recentError: v.optional(v.string()),
  }).index("byStoreId", ["storeId"]),

  favorites: defineTable({
    userId: v.string(),
    productId: v.string(),
    title: v.string(),
    price: v.number(),
    currency: v.string(),
    imageUrl: v.string(),
    productUrl: v.string(),
    storeId: v.string(),
    storeName: v.string(),
    createdAt: v.number(),
  })
    .index("byUser", ["userId"])
    .index("byUserProduct", ["userId", "productId"]),
});
