"use client";

import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

type NavItem = "Men" | "Women" | "Accessories" | "Brands";
type PricePreset =
  | "Smart range"
  | "Under $100"
  | "$100 - $200"
  | "$200 - $400"
  | "All prices";
type CategoryFilter = "Running shoes" | "Training gear" | "All gear";
type GenderFilter = "All" | "Men" | "Women";
type SortOption = "Best match" | "Price: Low to High" | "Price: High to Low";
const PRICE_FLOOR = 0;
const PRICE_CEIL = 500;
const RETAILERS = [
  { name: "Amazon", accent: "from-amber-400 to-orange-400" },
  { name: "Nike", accent: "from-sky-400 to-blue-500" },
  { name: "Adidas", accent: "from-emerald-400 to-teal-400" },
];

type Product = {
  id: string;
  title: string;
  price: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  storeId: string;
  storeName: string;
  rating?: number;
  reviewCount?: number;
  inStock: boolean;
};

export default function Home() {
  const [activeNav, setActiveNav] = useState<NavItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pricePreset, setPricePreset] = useState<PricePreset>("Smart range");
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 40,
    max: 260,
  });
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("Running shoes");
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("All");
  const [retailerFilter, setRetailerFilter] = useState<string[]>([
    "Amazon",
    "Nike",
    "Adidas",
  ]);
  const [sort, setSort] = useState<SortOption>("Best match");
  const [alertedProductIds, setAlertedProductIds] = useState<string[]>([]);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [storeErrors, setStoreErrors] = useState<
    { storeId: string; message: string }[]
  >([]);

  const runSearch = useAction(api.scrape.runSearch);

  const sortLabel = sort;

  const clampPrice = (value: number) =>
    Math.min(PRICE_CEIL, Math.max(PRICE_FLOOR, Math.round(value)));
  const clampRange = (range: { min: number; max: number }) => {
    const min = clampPrice(Math.min(range.min, range.max - 5));
    const max = clampPrice(Math.max(range.max, min + 5));
    return { min, max };
  };

  const matchesLabel = searchQuery.trim()
    ? `for “${searchQuery.trim()}”`
    : "";

  const handleNavClick = (item: NavItem) => {
    setActiveNav(item);
    if (item === "Men" || item === "Women") {
      setGenderFilter(item);
    }
    if (item === "Accessories") {
      setCategoryFilter("Training gear");
    }
    setLastAction(`Navigation: ${item} selected`);
  };

  const handleSearchSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSearchError(null);
    setStoreErrors([]);
    setIsLoading(true);

    try {
      const result = await runSearch({
        query: searchQuery.trim(),
        category: categoryFilter,
        priceMin: priceRange.min,
        priceMax: priceRange.max,
        stores: retailerFilter,
        gender: genderFilter,
      });

      setProducts(result.products as Product[]);
      setStoreErrors(result.storeErrors ?? []);
      setLastAction(
        result.fromCache
          ? "Loaded results from cache."
          : "Fetched fresh results from stores.",
      );
    } catch (error) {
      setSearchError(
        "Something went wrong while searching. Please try again in a moment.",
      );
      setLastAction("Search failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const applyRange = (
    range: { min: number; max: number },
    preset?: PricePreset,
  ) => {
    const bounded = clampRange(range);
    setPriceRange(bounded);
    setPricePreset(preset ?? "Smart range");
    setLastAction(`Price range: $${bounded.min} - $${bounded.max}`);
  };

  const handlePricePreset = (preset: PricePreset) => {
    const presetRange =
      preset === "Under $100"
        ? { min: PRICE_FLOOR, max: 100 }
        : preset === "$100 - $200"
          ? { min: 100, max: 200 }
          : preset === "$200 - $400"
            ? { min: 200, max: 400 }
            : preset === "All prices"
              ? { min: PRICE_FLOOR, max: PRICE_CEIL }
              : { min: 60, max: 240 };
    applyRange(presetRange, preset);
  };

  const handlePriceInputChange = (key: "min" | "max") => {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = Number(event.target.value);
      if (!Number.isFinite(value)) return;
      applyRange(
        key === "min"
          ? { ...priceRange, min: value }
          : { ...priceRange, max: value },
        "Smart range",
      );
    };
  };

  const handlePriceSliderChange = (key: "min" | "max") => {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = Number(event.target.value);
      if (!Number.isFinite(value)) return;
      applyRange(
        key === "min"
          ? { ...priceRange, min: value }
          : { ...priceRange, max: value },
        "Smart range",
      );
    };
  };

  const handleCategoryChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const value = event.target.value as CategoryFilter;
    setCategoryFilter(value);
    setLastAction(`Category set to: ${value}`);
  };

  const handleGenderChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as GenderFilter;
    setGenderFilter(value);
    setLastAction(`Gender set to: ${value}`);
  };
  const toggleRetailer = (name: string) => {
    setRetailerFilter((previous) => {
      const exists = previous.includes(name);
      const next = exists
        ? previous.filter((retailer) => retailer !== name)
        : [...previous, name];
      setLastAction(`Retailers: ${next.join(", ") || "none"}`);
      return next;
    });
  };
  const handleAllRetailers = () => {
    setRetailerFilter(RETAILERS.map((retailer) => retailer.name));
    setLastAction("Retailers: all");
  };

  const handleSortChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as SortOption;
    setSort(value);
    setLastAction(`Sort: ${value}`);
  };

  const toggleAlert = (id: string) => {
    setAlertedProductIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((pid) => pid !== id) : [...prev, id];
      setLastAction(
        exists
          ? "Price alert removed (demo — no notifications yet)"
          : "Price alert set (demo — no notifications yet)",
      );
      return next;
    });
  };

  const handleRetailClick = (where: string) => {
    setLastAction(`Would open retailer page: ${where}`);
  };

  const handleSignIn = () => {
    setLastAction("Sign in clicked (demo only)");
  };

  const handleGetStarted = () => {
    setLastAction("Get started clicked (demo only)");
  };

  const isRetailerActive = (name: string) => retailerFilter.includes(name);

  const isAlerted = (id: string) => alertedProductIds.includes(id);
  const priceMinPercent =
    ((priceRange.min - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100;
  const priceMaxPercent =
    ((priceRange.max - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Gradient BG Accent */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-gradient-to-br from-emerald-500/25 via-sky-500/10 to-transparent blur-3xl" />
        <div className="absolute top-40 -right-10 h-[26rem] w-[26rem] rounded-full bg-gradient-to-tl from-indigo-500/25 via-cyan-500/5 to-transparent blur-3xl" />
      </div>

      {/* Header */}
      <header className="w-full border-b border-slate-800/80 backdrop-blur flex-none">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 py-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setLastAction("Logo clicked")}
            className="inline-flex items-center gap-2 focus:outline-none"
          >
            <div className="h-8 w-8 rounded-md bg-slate-900/80 border border-slate-700/80 flex items-center justify-center">
              <span
                className="text-sm font-semibold tracking-tight text-emerald-400"
                style={{ letterSpacing: "-0.06em" }}
              >
                SP
              </span>
            </div>
            <div className="flex flex-col leading-none text-left">
              <span
                className="text-base font-semibold tracking-tight text-slate-50"
                style={{ letterSpacing: "-0.06em" }}
              >
                Sportly
              </span>
              <span className="text-sm text-slate-400">
                Smart sportswear search
              </span>
            </div>
          </button>

          {/* Main Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm">
            {(["Men", "Women", "Accessories", "Brands"] as NavItem[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`transition cursor-pointer ${
                    activeNav === item
                      ? "text-slate-50"
                      : "text-slate-300 hover:text-slate-50"
                  }`}
                >
                  {item}
                </button>
              ),
            )}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Retailer trust badges */}
            {/* <div className="hidden sm:flex items-center gap-2 text-[0.7rem] text-slate-400">
              <div className="flex items-center gap-2 text-slate-300">
                {(["Amazon", "Nike", "Adidas"] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleRetailer(name)}
                    className={`rounded-full border px-2 py-0.5 transition ${
                      isRetailerActive(name)
                        ? "border-emerald-400/70 bg-emerald-500/10 text-emerald-100"
                        : "border-slate-700/80 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            */}

            <button
              type="button"
              onClick={handleSignIn}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-700/90 bg-slate-900/80 px-3 py-1.5 text-sm text-slate-100 hover:border-emerald-500/60 hover:bg-slate-900 transition cursor-pointer"
            >
              <span>Sign in</span>
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/60 cursor-pointer"
            >
              <span>Get started</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
            {/* Left: Hero + Search */}
            <section className="space-y-8">
              {/* Hero copy */}
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
                  <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Compare prices across top sportswear brands</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-50">
                  Find the perfect gear.
                  <span className="text-emerald-400">Smarter.</span>
                  Faster.
                </h1>
                <p className="text-base sm:text-lg text-slate-300 max-w-xl">
                  Search thousands of running shoes, training apparel, and
                  performance gear in one place. Transparent pricing, trusted
                  retailers, no clutter.
                </p>

                {/* Quick stats */}
                <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-slate-900/90 border border-slate-700/80 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <span>50k+ products indexed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-slate-900/90 border border-slate-700/80 flex items-center justify-center">
                      <div className="h-2 w-2 rounded-sm bg-sky-400" />
                    </div>
                    <span>Real-time price comparison</span>
                  </div>
                </div>
              </div>

              {/* Search Card */}
              <section className="rounded-2xl border border-slate-800/90 bg-slate-950/70 shadow-[0_18px_45px_rgba(15,23,42,0.7)]">
                <div className="border-b border-slate-800/80 px-4 sm:px-6 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="uppercase tracking-wide">Discovery</span>
                    <span className="h-0.5 w-4 rounded-full bg-slate-700" />
                    <span className="text-slate-300">Search sportswear</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[0.7rem] text-slate-400">
                    <span className="hidden sm:inline">Ranked by</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/80 px-2 py-0.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>Value score</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Search Input */}
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                  >
                    <div className="flex-1 inline-flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2.5 focus-within:border-emerald-400/70 focus-within:ring-2 focus-within:ring-emerald-500/30 transition">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        data-lucide="search"
                        className="lucide lucide-search h-5 w-5 text-slate-400"
                      >
                        <path d="m21 21-4.34-4.34" />
                        <circle cx="11" cy="11" r="8" />
                      </svg>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search running shoes, training tops, yoga leggings..."
                        className="w-full bg-transparent border-none outline-none text-sm text-slate-100 placeholder:text-slate-500"
                      />
                      <div className="hidden sm:inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900/80 px-1.5 py-0.5 text-[0.7rem] text-slate-400">
                        <span>⌘</span>
                        <span>K</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/70 whitespace-nowrap"
                    >
                      <span>Search</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        data-lucide="arrow-right"
                        className="lucide lucide-arrow-right h-4 w-4 text-slate-950"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </button>
                  </form>

                  {/* Price filter */}
                  <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-3 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <div className="inline-flex items-center gap-2">
                        <span className="uppercase tracking-wide">
                          Price filter
                        </span>
                        <span className="h-0.5 w-4 rounded-full bg-slate-700" />
                        <span className="text-emerald-200">Slide to set range</span>
                      </div>
                      <span className="text-sm font-semibold text-slate-100">
                        ${priceRange.min} - ${priceRange.max}
                      </span>
                    </div>

                    <div className="relative pt-3">
                      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-slate-900/80 border border-slate-800/80" />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-gradient-to-r from-emerald-500/70 via-emerald-400/80 to-sky-400/70 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                        style={{
                          left: `${priceMinPercent}%`,
                          width: `${Math.max(priceMaxPercent - priceMinPercent, 2)}%`,
                        }}
                      />
                      <input
                        aria-label="Minimum price"
                        type="range"
                        min={PRICE_FLOOR}
                        max={PRICE_CEIL}
                        step={5}
                        value={priceRange.min}
                        onChange={handlePriceSliderChange("min")}
                        className="pointer-events-auto relative z-10 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-400 [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(16,185,129,0.18)] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-emerald-400 [&::-moz-range-thumb]:shadow-[0_0_0_4px_rgba(16,185,129,0.18)] [&::-moz-range-track]:bg-transparent"
                      />
                      <input
                        aria-label="Maximum price"
                        type="range"
                        min={PRICE_FLOOR}
                        max={PRICE_CEIL}
                        step={5}
                        value={priceRange.max}
                        onChange={handlePriceSliderChange("max")}
                        className="pointer-events-auto relative z-10 -mt-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-sky-300 [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(14,165,233,0.18)] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-sky-300 [&::-moz-range-thumb]:shadow-[0_0_0_4px_rgba(14,165,233,0.18)] [&::-moz-range-track]:bg-transparent"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[0.8rem]">
                      <label className="flex flex-col gap-1 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-slate-300">
                        <span className="text-[0.7rem] text-slate-500">Min</span>
                        <input
                          type="number"
                          min={PRICE_FLOOR}
                          max={PRICE_CEIL}
                          value={priceRange.min}
                          onChange={handlePriceInputChange("min")}
                          className="bg-transparent text-slate-100 outline-none border-none focus:outline-none focus:ring-0"
                        />
                      </label>
                      <label className="flex flex-col gap-1 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-slate-300">
                        <span className="text-[0.7rem] text-slate-500">Max</span>
                        <input
                          type="number"
                          min={PRICE_FLOOR}
                          max={PRICE_CEIL}
                          value={priceRange.max}
                          onChange={handlePriceInputChange("max")}
                          className="bg-transparent text-slate-100 outline-none border-none focus:outline-none focus:ring-0"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {((
                        [
                          "Smart range",
                          "Under $100",
                          "$100 - $200",
                          "$200 - $400",
                          "All prices",
                        ] satisfies PricePreset[]
                      )).map((preset) => {
                        const isActive = pricePreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handlePricePreset(preset)}
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 transition border ${
                              isActive
                                ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100 shadow-[0_8px_30px_rgba(16,185,129,0.12)]"
                                : "border-slate-800/90 bg-slate-900/80 text-slate-200 hover:border-slate-600"
                            }`}
                          >
                            {isActive && (
                              <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-emerald-400 to-sky-400" />
                            )}
                            <span>{preset}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Filter Row */}
                  <div className="grid sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3 sm:gap-4 text-xs">
                    {/* Column 1 */}
                    <div className="flex flex-wrap gap-2">
                      <div className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
                        <div className="flex items-center justify-between text-[0.7rem]">
                          <span className="text-slate-400">Category</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="chevron-down"
                            className="lucide lucide-chevron-down h-3 w-3 text-slate-500"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </div>

                        
                        <select
                          value={categoryFilter}
                          onChange={handleCategoryChange}
                          className="bg-transparent text-[0.7rem] text-slate-200 border-none outline-none focus:outline-none focus:ring-0 pr-4"
                        >
                          <option value="Running shoes">Running shoes</option>
                          <option value="Training gear">Training gear</option>
                          <option value="All gear">All gear</option>
                        </select>
                      </div>
                      <div className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
                        <div className="flex items-center justify-between text-[0.7rem]">
                          <span className="text-slate-400">Gender</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="chevron-down"
                            className="lucide lucide-chevron-down h-3 w-3 text-slate-500"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </div>
                        <select
                          value={genderFilter}
                          onChange={handleGenderChange}
                          className="mt-1 w-full bg-transparent text-sm text-slate-100 border-none outline-none focus:outline-none focus:ring-0"
                        >
                          <option value="All">All</option>
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                        </select>
                      </div>
                    </div>

                    {/* Column 2 */}
                    <div className="flex flex-wrap gap-2">
                      <div className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
                        <div className="flex items-center justify-between text-[0.7rem]">
                          <span className="text-slate-400">Retailers</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="chevron-down"
                            className="lucide lucide-chevron-down h-3 w-3 text-slate-500"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {RETAILERS.map((retailer) => {
                            const isSelected = retailerFilter.includes(
                              retailer.name,
                            );
                            return (
                              <button
                                key={retailer.name}
                                type="button"
                                onClick={() => toggleRetailer(retailer.name)}
                                className={`group inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[0.8rem] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                                  isSelected
                                    ? "border-emerald-400/70 bg-emerald-500/10 text-emerald-100 shadow-[0_10px_35px_rgba(16,185,129,0.08)]"
                                    : "border-slate-800/90 bg-slate-900/70 text-slate-200 hover:border-slate-500"
                                }`}
                              >
                                <span
                                  className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${retailer.accent} text-slate-950 text-[0.65rem] font-semibold shadow-inner shadow-black/30`}
                                >
                                  {retailer.name.slice(0, 2)}
                                </span>
                                <div className="flex flex-col items-start leading-tight">
                                  <span className="font-medium">
                                    {retailer.name}
                                  </span>
                                  <span className="text-[0.65rem] text-slate-400">
                                    {isSelected ? "Included" : "Tap to add"}
                                  </span>
                                </div>
                                <div
                                  className={`ml-auto h-4 w-4 rounded-full border flex items-center justify-center ${
                                    isSelected
                                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                                      : "border-slate-700 bg-slate-950 text-slate-500"
                                  }`}
                                >
                                  {isSelected && (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="h-3 w-3"
                                    >
                                      <path d="M20 6 9 17l-5-5" />
                                    </svg>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[0.65rem] text-slate-500">
                          <span>
                            Tap to include or exclude retailers for this search.
                          </span>
                          <button
                            type="button"
                            onClick={handleAllRetailers}
                            className="text-emerald-300 hover:text-emerald-200 transition"
                          >
                            Select all
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Value proposition row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[0.7rem]">
                    <div className="flex items-center gap-2 text-slate-400">
                      <div className="h-4 w-4 rounded-md bg-slate-900/80 border border-slate-700/80 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-gradient-to-tr from-emerald-400 to-sky-400" />
                      </div>
                      <span>No ads. No sponsored results. Just signal.</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400">
                      <div className="flex items-center gap-1">
                        <div className="h-3 w-3 rounded-full border border-emerald-400/70 bg-emerald-500/20" />
                        <span>Price alerts</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-3 w-3 rounded-full border border-sky-400/70 bg-sky-500/10" />
                        <span>Fit insights</span>
                      </div>
                    </div>
                  </div>

                  {lastAction && (
                    <p className="pt-3 text-[0.7rem] text-slate-500">
                      {lastAction}
                    </p>
                  )}
                </div>
              </section>
            </section>

            {/* Right: Live Results / Preview */}
            <section className="rounded-2xl border border-slate-800/90 bg-slate-950/70 shadow-[0_18px_45px_rgba(15,23,42,0.7)] flex flex-col">
              {/* Header row */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 px-4 sm:px-5 py-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-slate-900/80 border border-slate-700/80">
                    <div className="h-2.5 w-2.5 rounded-[0.35rem] bg-gradient-to-tr from-emerald-500 to-sky-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="uppercase tracking-wide">Live results</span>
                    <span className="text-slate-500">Curated picks across retailers</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[0.7rem] text-slate-400">
                  <span>Sort</span>
                  <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 border border-slate-700/80 px-2 py-0.5">
                    <select
                      value={sort}
                      onChange={handleSortChange}
                      className="bg-transparent text-[0.7rem] text-slate-200 border-none outline-none focus:outline-none focus:ring-0 pr-4"
                    >
                      <option value="Best match">Best match</option>
                      <option value="Price: Low to High">Price: Low to High</option>
                      <option value="Price: High to Low">Price: High to Low</option>
                    </select>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      data-lucide="chevron-down"
                      className="lucide lucide-chevron-down h-3 w-3 text-slate-500"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Product grid */}
              <div className="flex-1 overflow-hidden">
                <div className="h-full flex flex-col">
                  {/* Sticky filter bar */}
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[0.7rem] text-slate-200">
                        {isLoading ? "Searching..." : "Live feed"}
                      </span>
                      {matchesLabel && <span>{matchesLabel}</span>}
                    </div>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
                    {searchError && (
                      <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                        {searchError}
                      </div>
                    )}

                    {!!storeErrors.length && (
                      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[0.7rem] text-amber-100">
                        Some stores had issues: {" "}
                        {storeErrors.map((e) => e.storeId).join(", ")}. Results
                        from others are still shown.
                      </div>
                    )}

                    {isLoading && (
                      <>
                        <p className="text-[0.75rem] text-slate-400 mb-2">
                          Searching {retailerFilter.join(", ")}...
                        </p>
                        {Array.from({ length: 12 }).map((_, index) => (
                          <div
                            key={index}
                            className="rounded-xl border border-slate-800/80 bg-slate-950/90 p-3.5 sm:p-4 flex gap-3 sm:gap-4 animate-pulse"
                          >
                            <div className="h-20 w-24 sm:h-24 sm:w-28 rounded-lg bg-slate-900/80" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3 w-2/3 rounded bg-slate-800" />
                              <div className="h-3 w-3/4 rounded bg-slate-900" />
                              <div className="flex gap-2 pt-1">
                                <div className="h-4 w-16 rounded-full bg-slate-900" />
                                <div className="h-4 w-14 rounded-full bg-slate-900" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {!isLoading && !searchError && products.length === 0 && (
                      <div className="rounded-xl border border-slate-800/90 bg-slate-950/90 p-4 text-sm text-slate-300">
                        <p className="font-medium text-slate-100">
                          No results yet.
                        </p>
                        <p className="mt-1 text-slate-400">
                          Start by searching for a product and selecting your
                          favourite stores. Try terms like "running shoes",
                          "yoga pants", or "basketball gear".
                        </p>
                      </div>
                    )}

                    {!isLoading && products.length > 0 &&
                      products.map((product) => (
                        <article
                          key={product.id}
                          className="rounded-xl border border-slate-800/90 bg-slate-950/90 p-3.5 sm:p-4 flex gap-3 sm:gap-4 hover:border-slate-500/80 transition group"
                        >
                          <div className="relative h-20 w-24 sm:h-24 sm:w-28 rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden flex-shrink-0">
                            {product.imageUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.imageUrl}
                                alt={product.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute bottom-1 left-1 rounded-full bg-slate-950/90 border border-slate-700/80 px-1.5 py-0.5 text-[0.65rem] text-slate-200">
                              {product.storeName}
                            </span>
                          </div>

                          <div className="flex-1 flex flex-col gap-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1">
                                <h3 className="text-sm sm:text-base font-semibold tracking-tight text-slate-50">
                                  {product.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-slate-400">
                                  {typeof product.rating === "number" && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5">
                                      <span>⭐</span>
                                      <span>{product.rating.toFixed(1)}</span>
                                      {typeof product.reviewCount === "number" && (
                                        <span className="text-slate-500">
                                          ({product.reviewCount})
                                        </span>
                                      )}
                                    </span>
                                  )}
                                  {!product.inStock && (
                                    <span className="rounded-full bg-red-500/10 border border-red-500/60 px-2 py-0.5 text-red-200">
                                      Out of stock
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                              <div className="flex items-center gap-3">
                                <div className="flex items-baseline gap-1">
                                  <span className="text-base sm:text-lg font-semibold text-slate-50">
                                    {product.currency === "USD" ? "$" : ""}
                                    {product.price.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleAlert(product.id)}
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] transition border ${
                                    isAlerted(product.id)
                                      ? "bg-emerald-500/15 border-emerald-400/70 text-emerald-100"
                                      : "bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-slate-500"
                                  }`}
                                >
                                  <span>
                                    {isAlerted(product.id)
                                      ? "Alert set"
                                      : "Price alert"}
                                  </span>
                                </button>
                                <a
                                  href={product.productUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-[0.75rem] font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/70"
                                  onClick={() =>
                                    handleRetailClick(product.storeName)
                                  }
                                >
                                  <span>View deal</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Trust & How it works */}
          <section className="mt-10 lg:mt-12 grid lg:grid-cols-3 gap-6 border-t border-slate-800/80 pt-8">
            {/* Column 1 */}
            <div className="space-y-3">
              <h2 className="text-xl font-semibold tracking-tight text-slate-50">
                Built for smart, active shoppers
              </h2>
              <p className="text-base text-slate-300">
                Compare prices, fit insights, and retailer trust signals in a
                single, calm interface—so you can upgrade your gear, not your
                browser tabs.
              </p>
            </div>

            {/* Column 2 */}
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 h-6 w-6 rounded-md bg-slate-900/90 border border-slate-700/80 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    data-lucide="shield-check"
                    className="lucide lucide-shield-check h-3.5 w-3.5 text-emerald-300"
                  >
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-100">
                    Neutral, transparent rankings
                  </h3>
                  <p className="mt-1 text-base text-slate-300">
                    No sponsored listings. Products are ranked by a value score
                    that blends price, performance, and community sentiment.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-0.5 h-6 w-6 rounded-md bg-slate-900/90 border border-slate-700/80 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    data-lucide="sparkles"
                    className="lucide lucide-sparkles h-3.5 w-3.5 text-sky-300"
                  >
                    <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
                    <path d="M20 2v4" />
                    <path d="M22 4h-4" />
                    <circle cx="4" cy="20" r="2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-100">
                    One search, every major retailer
                  </h3>
                  <p className="mt-1 text-base text-slate-300">
                    Instantly see options from Amazon, Nike, Adidas and more
                    without hopping between sites or losing your filters.
                  </p>
                </div>
              </div>
            </div>

            {/* Column 3 */}
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 h-6 w-6 rounded-md bg-slate-900/90 border border-slate-700/80 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    data-lucide="timer"
                    className="lucide lucide-timer h-3.5 w-3.5 text-emerald-300"
                  >
                    <line x1="10" x2="14" y1="2" y2="2" />
                    <line x1="12" x2="15" y1="14" y2="11" />
                    <circle cx="12" cy="14" r="8" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-100">
                    From search to purchase in seconds
                  </h3>
                  <p className="mt-1 text-base text-slate-300">
                    Find your gear, click through to the retailer, and check
                    out. Your filters stay synced so it's easy to come back and
                    refine.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-[0.8rem]">
                <div className="flex items-center gap-2 text-slate-400">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>No account required to search</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <div className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  <span>Secure redirects to retailers</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <span>©</span>
            <span>Sportly</span>
            <span>•</span>
            <span>Sportswear discovery, not a retailer.</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setLastAction("Privacy policy clicked (demo)")}
              className="hover:text-slate-300"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setLastAction("Terms clicked (demo)")}
              className="hover:text-slate-300"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setLastAction("Contact clicked (demo)")}
              className="hover:text-slate-300"
            >
              Contact
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
