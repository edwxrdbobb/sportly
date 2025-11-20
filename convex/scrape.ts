import { action } from "./_generated/server";
import { v } from "convex/values";
import axios from "axios";
import * as cheerio from "cheerio";

export type StoreId = "amazon" | "nike" | "adidas";

export type Product = {
  id: string;
  title: string;
  price: number;
  currency: "USD";
  imageUrl: string;
  productUrl: string;
  storeId: StoreId;
  storeName: string;
  rating?: number;
  reviewCount?: number;
  inStock: boolean;
};

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17 Safari/605.1.15",
];

const pickUserAgent = () =>
  USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
const MAX_SAFE_PRICE = 2000;

const normalizePriceBounds = (priceMin: number, priceMax: number) => {
  const safeMin = Math.max(0, Math.floor(Number.isFinite(priceMin) ? priceMin : 0));
  const cappedMax = Number.isFinite(priceMax)
    ? Math.floor(priceMax)
    : MAX_SAFE_PRICE;
  const safeMax = Math.max(safeMin + 1, Math.min(MAX_SAFE_PRICE, cappedMax || MAX_SAFE_PRICE));
  return { priceMin: safeMin, priceMax: safeMax };
};

async function scrapeAmazon(queryText: string): Promise<Product[]> {
  const url = `https://www.amazon.com/s?k=${encodeURIComponent(
    queryText + " sportswear",
  )}`;

  const res = await axios.get(url, {
    headers: {
      "User-Agent": pickUserAgent(),
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeout: 10000,
  });

  const $ = cheerio.load(res.data);
  const products: Product[] = [];

  $(".s-result-item[data-component-type='s-search-result']").each(
    (_, el) => {
      if (products.length >= 15) return false;

      const root = $(el);
      const title = root.find("h2 a span").first().text().trim();
      if (!title) return;

      const priceWhole = root
        .find(".a-price .a-price-whole")
        .first()
        .text()
        .replace(/[^\d]/g, "");
      const priceFraction = root
        .find(".a-price .a-price-fraction")
        .first()
        .text()
        .replace(/[^\d]/g, "");

      const priceStr = priceWhole
        ? `${priceWhole}.${priceFraction || "00"}`
        : "";
      const price = priceStr ? Number(priceStr) : NaN;
      if (!price || !isFinite(price)) return;

      let imageUrl = root.find("img.s-image").attr("src") || "";
      if (imageUrl && imageUrl.startsWith("//")) {
        imageUrl = "https:" + imageUrl;
      }

      let href = root.find("h2 a").attr("href") || "";
      if (href.startsWith("/")) {
        href = "https://www.amazon.com" + href;
      }

      const ratingStr = root
        .find(".a-icon-star-small span.a-icon-alt")
        .first()
        .text()
        .trim();
      const ratingMatch = ratingStr.match(/([\d.]+)/);
      const rating = ratingMatch ? Number(ratingMatch[1]) : undefined;

      const reviewsStr = root
        .find(".a-size-base.s-underline-text")
        .first()
        .text()
        .replace(/[^\d]/g, "");
      const reviewCount = reviewsStr ? Number(reviewsStr) : undefined;

      const id = `amazon-${Buffer.from(title + priceStr).toString("base64")}`;

      products.push({
        id,
        title,
        price,
        currency: "USD",
        imageUrl,
        productUrl: href,
        storeId: "amazon",
        storeName: "Amazon",
        rating,
        reviewCount,
        inStock: true,
      });
    },
  );

  return products;
}

// These implementations are approximate and may need selector adjustments
// based on Nike and Adidas' current HTML structure.
async function scrapeNike(queryText: string): Promise<Product[]> {
  const url = `https://www.nike.com/w?q=${encodeURIComponent(
    queryText,
  )}&vst=${encodeURIComponent(queryText)}`;

  const res = await axios.get(url, {
    headers: {
      "User-Agent": pickUserAgent(),
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeout: 10000,
  });

  const $ = cheerio.load(res.data);
  const products: Product[] = [];

  $(".product-card").each((_, el) => {
    if (products.length >= 15) return false;
    const root = $(el);

    const title = root.find("[data-test=product-card__title]").text().trim();
    if (!title) return;

    const priceText =
      root.find("[data-test=product-price-reduced]").text().trim() ||
      root.find("[data-test=product-price]").text().trim();
    const priceMatch = priceText.replace(/[^\d.]/g, "");
    const price = priceMatch ? Number(priceMatch) : NaN;
    if (!price || !isFinite(price)) return;

    let imageUrl =
      root.find("img").first().attr("src") ||
      root.find("source").first().attr("srcset")?.split(" ")[0] ||
      "";

    if (imageUrl && imageUrl.startsWith("//")) {
      imageUrl = "https:" + imageUrl;
    }

    let href = root.find("a").first().attr("href") || "";
    if (href.startsWith("/")) {
      href = "https://www.nike.com" + href;
    }

    const id = `nike-${Buffer.from(title + price.toString()).toString(
      "base64",
    )}`;

    products.push({
      id,
      title,
      price,
      currency: "USD",
      imageUrl,
      productUrl: href,
      storeId: "nike",
      storeName: "Nike",
      inStock: true,
    });
  });

  return products;
}

async function scrapeAdidas(queryText: string): Promise<Product[]> {
  const url = `https://www.adidas.com/us/search?q=${encodeURIComponent(
    queryText,
  )}`;

  const res = await axios.get(url, {
    headers: {
      "User-Agent": pickUserAgent(),
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeout: 10000,
  });

  const $ = cheerio.load(res.data);
  const products: Product[] = [];

  // Approximate selector for Adidas product grid
  $("[data-auto-id='products-list'] article, .product-card").each((_, el) => {
    if (products.length >= 15) return false;
    const root = $(el);

    const title =
      root.find("[itemprop='name']").text().trim() ||
      root.find(".gl-product-card__name").text().trim();
    if (!title) return;

    const priceText =
      root.find("[itemprop='price']").text().trim() ||
      root.find(".gl-price__value").text().trim();
    const priceMatch = priceText.replace(/[^\d.]/g, "");
    const price = priceMatch ? Number(priceMatch) : NaN;
    if (!price || !isFinite(price)) return;

    let imageUrl =
      root.find("img").first().attr("src") ||
      root.find("source").first().attr("srcset")?.split(" ")[0] ||
      "";
    if (imageUrl && imageUrl.startsWith("//")) {
      imageUrl = "https:" + imageUrl;
    }

    let href = root.find("a").first().attr("href") || "";
    if (href.startsWith("/")) {
      href = "https://www.adidas.com" + href;
    }

    const id = `adidas-${Buffer.from(title + price.toString()).toString(
      "base64",
    )}`;

    products.push({
      id,
      title,
      price,
      currency: "USD",
      imageUrl,
      productUrl: href,
      storeId: "adidas",
      storeName: "Adidas",
      inStock: true,
    });
  });

  return products;
}

export const runSearch = action({
  args: {
    query: v.string(),
    category: v.string(),
    priceMin: v.number(),
    priceMax: v.number(),
    stores: v.array(v.string()),
    gender: v.string(),
  },
  handler: async (ctx, args) => {
    const { priceMin, priceMax } = normalizePriceBounds(
      args.priceMin,
      args.priceMax,
    );
    const normalizedStores = args.stores.map((s) => s.toLowerCase());

    // 1. Try cache first
    const cached = await ctx.runQuery("searchCache:getCachedSearch", {
      ...args,
      priceMin,
      priceMax,
      stores: normalizedStores,
    });

    if (cached) {
      return { ...cached, fromCache: true, storeErrors: [] };
    }

    // 2. Orchestrate scrapers in parallel
    const storeFns: Record<string, (q: string) => Promise<Product[]>> = {
      amazon: scrapeAmazon,
      nike: scrapeNike,
      adidas: scrapeAdidas,
    };

    const tasks = normalizedStores
      .map((storeId) => {
        const fn = storeFns[storeId];
        if (!fn) return null;
        return { storeId, fn };
      })
      .filter(Boolean) as { storeId: string; fn: (q: string) => Promise<Product[]> }[];

    const results = await Promise.allSettled(
      tasks.map((t) => t.fn(args.query)),
    );

    const products: Product[] = [];
    const storeErrors: { storeId: string; message: string }[] = [];

    for (let i = 0; i < results.length; i++) {
      const { storeId } = tasks[i];
      const r = results[i];

      if (r.status === "fulfilled") {
        products.push(...r.value);

        await ctx.runMutation("storeStatus:updateStoreStatus", {
          storeId,
          name: storeId[0].toUpperCase() + storeId.slice(1),
          success: true,
        });
      } else {
        const message =
          (r as any).reason?.message ||
          (r as any).reason?.toString?.() ||
          "Unknown error";
        storeErrors.push({ storeId, message });

        await ctx.runMutation("storeStatus:updateStoreStatus", {
          storeId,
          name: storeId[0].toUpperCase() + storeId.slice(1),
          success: false,
          errorMessage: message,
        });
      }
    }

    // 3. Apply price range filtering
    const filtered = products.filter((p) => {
      if (priceMin && p.price < priceMin) return false;
      if (priceMax && p.price > priceMax) return false;
      return true;
    });

    // 4. Deduplicate by loose title + rounded price
    const deduped: Product[] = [];
    const seen = new Set<string>();

    for (const p of filtered) {
      const key = `${p.title
        .toLowerCase()
        .replace(/\s+/g, " ")
        .slice(0, 40)}-${Math.round(p.price)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(p);
    }

    // 5. Sort by price ascending
    deduped.sort((a, b) => a.price - b.price);

    const totalCount = deduped.length;

    // 6. Store in cache
    await ctx.runMutation("searchCache:upsertSearchCache", {
      ...args,
      priceMin,
      priceMax,
      stores: normalizedStores,
      products: deduped,
      totalCount,
    });

    return {
      products: deduped,
      totalCount,
      fromCache: false,
      storeErrors,
    };
  },
});
