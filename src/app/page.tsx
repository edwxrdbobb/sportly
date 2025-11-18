"use client";

import { useState } from "react";

type NavItem = "Men" | "Women" | "Accessories" | "Brands";
type PrimaryFilter =
  | "Best value"
  | "Running"
  | "Training"
  | "Yoga"
  | "Outdoor"
  | "Under $100";
type CategoryFilter = "Running shoes" | "Training gear" | "All gear";
type GenderFilter = "All" | "Men" | "Women";
type SortOption = "Best match" | "Price: Low to High" | "Price: High to Low";

export default function Home() {
  const [activeNav, setActiveNav] = useState<NavItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [primaryFilter, setPrimaryFilter] = useState<PrimaryFilter>("Best value");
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

  const sortLabel = sort;

  const matchesLabel = searchQuery.trim()
    ? `for “${searchQuery.trim()}”`
    : "for “running shoes under $150”";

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

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setLastAction(
      searchQuery.trim()
        ? `Searching for: "${searchQuery.trim()}" (demo — no backend yet)`
        : "Searching all sportswear (demo — no backend yet)",
    );
  };

  const handlePrimaryFilterClick = (filter: PrimaryFilter) => {
    setPrimaryFilter(filter);
    setLastAction(`Primary filter: ${filter}`);
  };

  const cycleCategory = () => {
    const order: CategoryFilter[] = [
      "Running shoes",
      "Training gear",
      "All gear",
    ];
    const index = order.indexOf(categoryFilter);
    const next = order[(index + 1) % order.length];
    setCategoryFilter(next);
    setLastAction(`Category set to: ${next}`);
  };

  const cycleGender = () => {
    const order: GenderFilter[] = ["All", "Men", "Women"];
    const index = order.indexOf(genderFilter);
    const next = order[(index + 1) % order.length];
    setGenderFilter(next);
    setLastAction(`Gender set to: ${next}`);
  };

  const toggleRetailer = (name: string) => {
    setRetailerFilter((prev) => {
      const exists = prev.includes(name);
      const next = exists ? prev.filter((r) => r !== name) : [...prev, name];
      setLastAction(`Retailers: ${next.join(", ") || "none"}`);
      return next;
    });
  };

  const rotateSort = () => {
    setSort((prev) => {
      const order: SortOption[] = [
        "Best match",
        "Price: Low to High",
        "Price: High to Low",
      ];
      const index = order.indexOf(prev);
      const next = order[(index + 1) % order.length];
      setLastAction(`Sort: ${next}`);
      return next;
    });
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
                  className={`transition ${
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
            <div className="hidden sm:flex items-center gap-2 text-[0.7rem] text-slate-400">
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

            <button
              type="button"
              onClick={handleSignIn}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-700/90 bg-slate-900/80 px-3 py-1.5 text-sm text-slate-100 hover:border-emerald-500/60 hover:bg-slate-900 transition"
            >
              <span>Sign in</span>
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/60"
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

                  {/* Filter Pills */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {(
                      [
                        "Best value",
                        "Running",
                        "Training",
                        "Yoga",
                        "Outdoor",
                        "Under $100",
                      ] as PrimaryFilter[]
                    ).map((pill) => {
                      const isActive = primaryFilter === pill;
                      const isBest = pill === "Best value";
                      const activeClasses = isBest
                        ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-100"
                        : "bg-slate-900/90 border-emerald-400/60 text-emerald-100";
                      const inactiveClasses = isBest
                        ? "bg-emerald-500/10 border-emerald-400/40 text-emerald-200"
                        : "bg-slate-900/80 border-slate-700/80 text-slate-200 hover:border-slate-500";

                      return (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => handlePrimaryFilterClick(pill)}
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 transition border ${
                            isActive ? activeClasses : inactiveClasses
                          }`}
                        >
                          {pill === "Best value" && (
                            <div className="h-3 w-3 rounded-full bg-gradient-to-tr from-emerald-400 to-sky-400" />
                          )}
                          <span>{pill}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Filter Row */}
                  <div className="grid sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3 sm:gap-4 text-xs">
                    {/* Column 1 */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={cycleCategory}
                        className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-left"
                      >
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
                        <div className="mt-1 text-slate-100 text-sm">{categoryFilter}</div>
                      </button>
                      <button
                        type="button"
                        onClick={cycleGender}
                        className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-left"
                      >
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
                        <div className="mt-1 text-slate-100 text-sm">{genderFilter}</div>
                      </button>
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
                        <div className="mt-1 flex flex-wrap gap-1 text-[0.7rem] text-slate-200">
                          {(["Amazon", "Nike", "Adidas"] as const).map((name) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => toggleRetailer(name)}
                              className={`rounded-full border px-1.5 py-0.5 transition ${
                                isRetailerActive(name)
                                  ? "border-emerald-400/70 bg-emerald-500/10 text-emerald-100"
                                  : "border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-slate-500"
                              }`}
                            >
                              {name}
                            </button>
                          ))}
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
                  <button
                    type="button"
                    onClick={rotateSort}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 border border-slate-700/80 px-2 py-0.5"
                  >
                    <span>{sortLabel}</span>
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
                  </button>
                </div>
              </div>

              {/* Product grid */}
              <div className="flex-1 overflow-hidden">
                <div className="h-full flex flex-col">
                  {/* Sticky filter bar */}
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[0.7rem] text-slate-200">
                        3 matches
                      </span>
                      <span>{matchesLabel}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[0.7rem] text-slate-400">
                      <div className="flex items-center gap-1">
                        <div className="h-3 w-3 rounded-full bg-emerald-400/90" />
                        <span>Best value</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-3 w-3 rounded-full bg-slate-400/70" />
                        <span>Retailer price</span>
                      </div>
                    </div>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
                    {/* Product card 1 */}
                    <article className="rounded-xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-slate-950/95 to-slate-950/95 p-3.5 sm:p-4 flex gap-3 sm:gap-4 hover:border-emerald-400/80 transition group">
                      {/* Image */}
                      <div className="relative h-20 w-24 sm:h-24 sm:w-28 rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden flex-shrink-0">
                        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/25 via-slate-900/50 to-sky-500/20" />
                        <div className="absolute inset-x-2 inset-y-2 rounded-md border border-slate-600/60" />
                        <span className="absolute bottom-1 left-1 rounded-full bg-slate-950/90 border border-slate-700/80 px-1.5 py-0.5 text-[0.65rem] text-slate-200">
                          Nike
                        </span>
                        <span className="absolute top-1 right-1 rounded-full bg-emerald-500/90 px-1.5 py-0.5 text-[0.65rem] text-slate-950 font-medium">
                          Best value
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-slate-50">
                              AirZoom Tempo Next – Lightweight Road Runner
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-300">
                              Responsive cushioning with breathable mesh upper.
                              Built for tempo runs and everyday mileage.
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                Neutral
                              </span>
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                Road
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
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
                                  data-lucide="activity"
                                  className="lucide lucide-activity h-3 w-3 text-emerald-400"
                                >
                                  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
                                </svg>
                                <span>Daily training</span>
                              </span>
                            </div>
                          </div>
                          {/* Value score */}
                          <div className="flex flex-col items-end gap-1 text-[0.7rem]">
                            <div className="inline-flex items-center gap-1 rounded-full bg-slate-950/90 border border-emerald-500/60 px-2 py-0.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-400" />
                              <span className="text-emerald-200">92</span>
                              <span className="text-slate-400">value</span>
                            </div>
                            <button
                              type="button"
                              className="hidden sm:inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200"
                              onClick={() =>
                                setLastAction(
                                  "Why this ranking: demo explanation not implemented",
                                )
                              }
                            >
                              <span>Why this ranking</span>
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
                                data-lucide="info"
                                className="lucide lucide-info h-3 w-3"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 16v-4" />
                                <path d="M12 8h.01" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Price row */}
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                          <div className="flex items-center gap-3">
                            <div className="flex items-baseline gap-1">
                              <span className="text-base sm:text-lg font-semibold text-slate-50">
                                $129
                              </span>
                              <span className="text-xs text-slate-400 line-through">
                                $160
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 px-2 py-0.5 text-[0.7rem] text-emerald-200">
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
                                data-lucide="trending-down"
                                className="lucide lucide-trending-down h-3 w-3 text-emerald-300"
                              >
                                <path d="M16 17h6v-6" />
                                <path d="m22 17-8.5-8.5-5 5L2 7" />
                              </svg>
                              <span>19% below average</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleAlert("tempo-next")}
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] transition border ${
                                isAlerted("tempo-next")
                                  ? "bg-emerald-500/15 border-emerald-400/70 text-emerald-100"
                                  : "bg-slate-900/90 border-slate-700/80 text-slate-200 hover:border-slate-500"
                              }`}
                            >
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
                                data-lucide="bell"
                                className="lucide lucide-bell h-3.5 w-3.5 text-slate-300"
                              >
                                <path d="M10.268 21a2 2 0 0 0 3.464 0" />
                                <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
                              </svg>
                              <span>
                                {isAlerted("tempo-next")
                                  ? "Alert set"
                                  : "Price alert"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRetailClick("Nike")}
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-[0.75rem] font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/70"
                            >
                              <span>View at Nike</span>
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
                                data-lucide="external-link"
                                className="lucide lucide-external-link h-3.5 w-3.5"
                              >
                                <path d="M15 3h6v6" />
                                <path d="M10 14 21 3" />
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>

                    {/* Product card 2 */}
                    <article className="rounded-xl border border-slate-800/90 bg-slate-950/90 p-3.5 sm:p-4 flex gap-3 sm:gap-4 hover:border-slate-500/80 transition group">
                      <div className="relative h-20 w-24 sm:h-24 sm:w-28 rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden flex-shrink-0">
                        <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/15 via-slate-900/60 to-emerald-500/10" />
                        <span className="absolute bottom-1 left-1 rounded-full bg-slate-950/90 border border-slate-700/80 px-1.5 py-0.5 text-[0.65rem] text-slate-200">
                          Adidas
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-slate-50">
                              Ultraboost Pulse – Cushioned Distance Trainer
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-300">
                              Plush cushioning with energy return midsole for
                              long runs and recovery days.
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                Cushion
                              </span>
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                Road
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 text-[0.7rem]">
                            <div className="inline-flex items-center gap-1 rounded-full bg-slate-950/90 border border-emerald-500/40 px-2 py-0.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                              <span className="text-emerald-200">88</span>
                              <span className="text-slate-400">value</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                          <div className="flex items-center gap-3">
                            <div className="flex items-baseline gap-1">
                              <span className="text-base sm:text-lg font-semibold text-slate-50">
                                $150
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-[0.7rem] text-slate-300">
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
                                data-lucide="tag"
                                className="lucide lucide-tag h-3 w-3 text-slate-400"
                              >
                                <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
                                <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
                              </svg>
                              <span>Free shipping</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleRetailClick("Adidas offers")}
                              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 text-[0.75rem] text-slate-100 hover:border-slate-500 transition"
                            >
                              <span>Compare offers</span>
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
                                className="lucide lucide-arrow-right h-3.5 w-3.5"
                              >
                                <path d="M5 12h14" />
                                <path d="m12 5 7 7-7 7" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>

                    {/* Product card 3 */}
                    <article className="rounded-xl border border-slate-800/90 bg-slate-950/90 p-3.5 sm:p-4 flex gap-3 sm:gap-4 hover:border-slate-500/80 transition group">
                      <div className="relative h-20 w-24 sm:h-24 sm:w-28 rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden flex-shrink-0">
                        <div className="absolute inset-0 bg-gradient-to-tr from-slate-700/60 via-slate-950/80 to-slate-800/60" />
                        <span className="absolute bottom-1 left-1 rounded-full bg-slate-950/90 border border-slate-700/80 px-1.5 py-0.5 text-[0.65rem] text-slate-200">
                          Amazon
                        </span>
                        <span className="absolute top-1 right-1 rounded-full bg-slate-950/90 border border-slate-700/80 px-1.5 py-0.5 text-[0.65rem] text-amber-300">
                          Prime
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-slate-50">
                              Lightweight Performance Tee (3-Pack)
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-300">
                              Moisture-wicking, quick-dry fabric for gym,
                              running, and everyday training.
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                Training
                              </span>
                              <span className="rounded-full bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-slate-200">
                                3-pack
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 text-[0.7rem]">
                            <div className="inline-flex items-center gap-1 rounded-full bg-slate-950/90 border border-emerald-500/30 px-2 py-0.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                              <span className="text-emerald-200">86</span>
                              <span className="text-slate-400">value</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                          <div className="flex items-center gap-3">
                            <div className="flex items-baseline gap-1">
                              <span className="text-base sm:text-lg font-semibold text-slate-50">
                                $42
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2 py-0.5 text-[0.7rem] text-emerald-200">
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
                                data-lucide="thumbs-up"
                                className="lucide lucide-thumbs-up h-3 w-3 text-emerald-300"
                              >
                                <path d="M7 10v12" />
                                <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                              </svg>
                              <span>Great value per piece</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleRetailClick("Amazon")}
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-[0.75rem] font-medium text-slate-950 hover:bg-emerald-400 transition shadow-sm shadow-emerald-500/70"
                            >
                              <span>View at Amazon</span>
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
                                data-lucide="external-link"
                                className="lucide lucide-external-link h-3.5 w-3.5"
                              >
                                <path d="M15 3h6v6" />
                                <path d="M10 14 21 3" />
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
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
