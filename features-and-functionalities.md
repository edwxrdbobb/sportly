# Implement Backend Functionality for Sportswear Discovery Platform

## Current State
I have a complete Next.js frontend with Tailwind CSS for a sportswear discovery platform. The UI is fully designed and responsive, including:
- Search form with filters (category tabs, price slider, store selection, gender filter)
- Product grid layout with card components
- Loading skeletons
- Empty states
- Error states

**What I Need**: Full backend implementation using Convex to make the frontend functional.

---

## What You Need to Build

### Part 1: Convex Setup and Configuration

**Initialize Convex in the Project**:
Set up Convex in my existing Next.js project. Install the Convex package, initialize it, and create the Convex folder structure with all necessary configuration files.

**Database Schema**:
Create a comprehensive database schema with three main tables:

First, a **search cache table** that stores search results temporarily to avoid repeated scraping. This should include fields for the search query string, all filter parameters (category, price minimum, price maximum, selected stores array, and gender), an array of complete product objects with all their details, total result count, timestamps for when it was created and when it expires. Index this table by the search query and expiration time for efficient lookups.

Second, a **stores table** to track the health and reliability of each e-commerce website we scrape. Store the unique store identifier, display name, current operational status (active, inactive, or error), timestamp of last check, a success rate percentage that tracks reliability over time, and any recent error messages. Index by store ID for quick status lookups.

Third, a **favorites table** where users can save products they're interested in. Store the user's ID, product ID, essential product information (title, price, image URL, store link, store name), and creation timestamp. Index by both user ID and product ID for efficient queries.

**Convex Provider Setup**:
Create a client-side Convex provider component that wraps the application and makes Convex available throughout. Then integrate this into the root layout so all pages can access Convex functionality.

---

### Part 2: Database Query and Mutation Functions

**Cache Retrieval Query**:
Build a query function that checks if cached results exist for a given search. It should take the search query and all filter parameters as arguments, then look for matching cache entries that haven't expired yet. The matching logic needs to be precise—verify that the query text matches exactly, all stores in the array match, price range matches, category matches, and gender filter matches. Return the cached results if found, or null if no valid cache exists.

**Cache Storage Mutation**:
Create a mutation function that saves new search results to the cache. Before inserting new data, clean up any old cache entries for the same query to prevent duplicate data accumulation. Store the complete search parameters, the array of product results, total result count, current timestamp, and calculate an expiration timestamp (30 minutes in the future). This ensures searches are fresh but we're not constantly hitting external websites.

**Store Status Tracking**:
Build query and mutation functions for managing store health. The query should retrieve the current status of all stores. The mutation should update a store's status after each scraping attempt—when a store succeeds, incrementally improve its success rate (cap at 100%); when it fails, decrease the success rate and log the error message. If it's the first time tracking this store, create a new entry with initial values.

**Favorites Management**:
Create functions to add products to a user's favorites list (with duplicate checking), remove favorites, and retrieve all favorites for a user sorted by most recent first.

---

### Part 3: Web Scraping Implementation

**Scraper Orchestration Action**:
Build the main scraping coordinator function that takes user search parameters and manages the entire scraping workflow. This function needs to:

Import all individual store scraper functions and organize them in a lookup object by store ID. Take the user's selected stores array and create concurrent scraping promises for each one. Use Promise.allSettled (not Promise.all) so that if one store fails, others can still succeed. Collect all product results from successful scrapers into a single array.

Apply the price range filter if the user specified minimum or maximum prices—filter out any products outside their budget. Remove duplicate products that might appear multiple times (same product from different stores or duplicate entries). This requires checking if product titles are very similar and prices are close. Sort the final array by price in ascending order (cheapest first).

Track which stores succeeded and which failed. For each successful store, call the store status update mutation to mark it as active. For failed stores, mark them as error status and log the specific error message. Return the final product array, total count, and any error information.

**Amazon Scraper**:
Create a scraper specifically for Amazon. Construct the Amazon search URL with the user's query plus "sportswear" to keep results relevant. Make an HTTP request with realistic browser headers (User-Agent, Accept, Accept-Language) to avoid being blocked or flagged as a bot.

Parse the returned HTML using Cheerio. Find all product result elements using Amazon's specific data attribute selectors. For each product, extract the title from the h2 span, price from the price-whole and price-fraction elements, primary image URL, product link, star rating if available, and review count if available.

Clean and validate the extracted data—ensure prices are converted to proper numbers, image URLs are absolute (add https: if relative), product links are absolute (prefix with amazon.com domain if relative). Create standardized product objects with a unique ID, all extracted fields, currency set to USD, in-stock status, and store name as "Amazon". Limit extraction to about 12-15 products to keep results manageable.

Handle all errors gracefully—if the request fails, if parsing fails, or if specific elements are missing, log the error and either skip that product or throw an error to be caught by the orchestrator.

**Nike Scraper**:
Build a similar scraper for Nike's website. Use Nike's search URL format, make the request with proper headers, parse with Cheerio using Nike-specific CSS selectors. Nike's HTML structure will be different from Amazon, so identify their product card class names, title selectors, price selectors, and image selectors. Extract the same standardized fields and return product objects in the same format. Handle Nike's specific quirks—they might use different price formats or have different image URL structures.

**Adidas Scraper**:
Create an Adidas scraper following the same pattern. Each major e-commerce site has its own HTML structure and CSS classes, so this scraper needs to understand Adidas's specific DOM structure. Find their product grid items, extract titles, prices, images, and links. Return the same standardized product format.

**Error Handling Strategy**:
Each scraper should handle multiple failure scenarios: network timeouts, HTTP errors (404, 500, etc.), HTML parsing errors when selectors don't match, missing required fields, and rate limiting. When errors occur, throw descriptive error messages that the orchestrator can catch and log. Never let one scraper failure crash the entire search—the orchestrator handles failures gracefully.

**Anti-Detection Measures**:
All scrapers should use realistic browser headers to appear like normal users. Rotate User-Agent strings if possible. Add slight random delays between requests if making multiple requests. Respect reasonable rate limits—don't hammer servers with rapid-fire requests.

---

### Part 4: Frontend Integration

**Connect Frontend to Convex**:
Identify where the frontend currently has placeholder data or mock functions. Replace these with actual Convex hooks. Use the useAction hook for triggering the scraping function (since it's an async external operation). Use the useQuery hook if checking cache before scraping. Use the useMutation hook for adding favorites.

**Search Form Integration**:
Wire up the search form's submit handler to call the scraping action. Collect all the filter values from the form state (search query, selected category, price range min/max, selected stores array, gender filter). Pass these parameters to the Convex scraping action. Handle the loading state by showing skeleton screens while waiting for results. Handle success by updating the product state with returned results. Handle errors by displaying user-friendly error messages.

**Results Display Integration**:
Once results are returned from the scraping action, map over the product array and render product cards with real data. Display the product image, title, formatted price (with dollar sign and two decimal places), store name badge, discount percentage if applicable, rating and review count if available, and a "View Deal" button that links to the original store's product page (opens in new tab).

**Loading State Management**:
Show skeleton loading cards while the scraping is in progress. The skeleton count should match the expected result count (12-15). Display a "Searching Amazon, Nike, Adidas..." message to give feedback about what's happening. Keep the UI stable—don't shift layouts when real content loads.

**Error State Handling**:
Display appropriate UI for different error scenarios. If all stores fail, show a prominent error message suggesting the user try again later. If some stores fail but others succeed, quietly show the successful results and maybe display a small notice about which stores had issues. If there's a network error, show a "Check your connection" message.

**Empty Results Handling**:
When the search returns zero products, display the empty state UI suggesting the user broaden their search criteria, select more stores, or adjust their price range.

**Cache Optimization**:
Before triggering a new scrape, optionally check if cached results exist for the exact same query and filters. If valid cache exists and is less than 30 minutes old, return those results immediately instead of scraping. This makes the app feel much faster for repeated searches.

---

### Part 5: Environment Configuration

**Environment Variables**:
Set up the .env.local file with the Convex deployment URL. Make sure this variable is prefixed with NEXT_PUBLIC_ so it's accessible in client components. Ensure the Convex dev environment is running and the URL is correct.

**Convex Deployment**:
Prepare for deployment by ensuring all Convex functions are properly exported, the schema is finalized, and environment variables are configured. Test the Convex functions in development before deploying to production.

---

### Part 6: Testing and Validation

**Test Each Scraper Individually**:
Verify that each store scraper (Amazon, Nike, Adidas) successfully returns product data. Test with various search queries like "running shoes", "yoga pants", "basketball gear". Check that all product fields are populated correctly, prices are numbers, image URLs work, and store links are valid.

**Test the Full Flow**:
Perform end-to-end testing from the frontend. Enter a search query, select filters, submit the form, wait for results, verify results display correctly. Test edge cases like searching with no stores selected, extremely narrow price ranges, queries that return no results.

**Test Caching**:
Run the same search twice in a row. The second time should return results instantly from cache rather than scraping again. Verify cache expiration by waiting 30+ minutes and confirming it re-scrapes.

**Test Error Scenarios**:
Temporarily break one scraper to ensure errors are handled gracefully and other scrapers still work. Test with invalid search queries, check error messages are user-friendly, verify the UI doesn't crash.

**Performance Testing**:
Measure how long searches take (should be 5-15 seconds for 3 stores). Verify parallel scraping is working (all stores should scrape simultaneously, not sequentially). Check that the UI remains responsive during scraping.

---

### Part 7: Optimization and Polish

**Data Normalization**:
Ensure all prices are consistently formatted. Remove duplicate products intelligently (compare titles with fuzzy matching since exact matches are rare). Clean product titles by removing excessive whitespace, special characters, or HTML entities.

**Improve Scraping Reliability**:
Add timeout handling (fail gracefully after 10 seconds per store). Implement retry logic (try once more if first attempt fails). Add more robust selector fallbacks (if primary selector fails, try alternate selectors).

**Store Health Dashboard** (Optional):
Display store status somewhere in the UI so users know which stores are currently working. Show success rates or "last checked" timestamps. Update this in real-time based on scraping attempts.

**User Experience Enhancements**:
Add subtle animations when products load. Implement smooth scrolling to results after search completes. Show a result count summary. Add a "Search again" or "Modify search" button in the results view.

---

## Critical Requirements

**Must-Haves**:
✅ All three store scrapers (Amazon, Nike, Adidas) functional
✅ Scraping happens in parallel (concurrent, not sequential)
✅ Caching system works and respects 30-minute TTL
✅ Frontend successfully displays scraped products
✅ Error handling prevents crashes and provides feedback
✅ Loading states give clear feedback during async operations
✅ Product cards show all required fields (image, title, price, store, link)
✅ "View Deal" links open correct product pages in new tabs
✅ Price filtering works accurately
✅ Store selection affects which scrapers run
✅ Results are sorted by price (lowest first)

**Nice-to-Haves** (if time permits):
- Favorites functionality fully working
- Store health tracking visible to users
- More sophisticated duplicate detection
- Additional stores beyond the initial three
- Price history or deal quality indicators
- Search suggestions or autocomplete

---

## Important Notes and Considerations

**Web Scraping Legality**:
This is for educational/demonstration purposes. Production use requires proper API access or explicit permission from retailers. Respect robots.txt files and implement reasonable rate limiting to avoid overwhelming target servers.

**Maintenance Reality**:
Website HTML structures change frequently. Scrapers will need regular updates when sites redesign or change their CSS selectors. Build scrapers with this in mind—use multiple selector strategies and fail gracefully.

**Rate Limiting**:
Don't make too many requests too quickly. Implement delays between requests to the same domain. Consider the ethical implications and server load impact.

**Alternative Approaches**:
For production, strongly recommend using official APIs like Amazon Product Advertising API, Nike API, etc. Web scraping should be a fallback or demonstration approach, not the primary strategy for a real business.

**Performance Expectations**:
Scraping 3 stores will typically take 5-15 seconds. This is normal—real HTTP requests to external sites take time. Set user expectations appropriately with loading indicators.

---

## Expected Outcome

When complete, the application should:
1. Accept user search queries with multiple filter options
2. Scrape selected e-commerce stores in real-time
3. Display aggregated results in a beautiful product grid
4. Show accurate prices, images, and direct links to products
5. Handle errors gracefully without crashing
6. Cache results to improve performance
7. Feel fast and responsive despite network delays
8. Work flawlessly on desktop and mobile

The frontend and backend should work together seamlessly, creating a professional product discovery experience that actually helps users find the best athletic gear deals.