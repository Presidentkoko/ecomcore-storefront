# Syncing products, prices and stock into Shopify

**Goal:** push products, prices and stock from the central system into each merchant's Shopify store, without overwriting changes the merchant makes there.

## App and APIs

- **App:** a Shopify app built with Shopify CLI. The merchant installs it through OAuth, and we store an **offline access token** for each shop. We ask only for the scopes we need: `write_products`, `write_inventory` and `read_locations`. The embedded admin UI (settings, sync log, conflicts) uses session tokens.
- **GraphQL Admin API.** REST is legacy, so everything new goes through GraphQL, on a pinned API version that we upgrade every quarter.
  - **First import:** `bulkOperationRunMutation`, with a JSONL file uploaded through `stagedUploadsCreate`. It runs asynchronously and doesn't use up the normal rate limit.
  - **Creating products:** `productSet`, keyed on our SKU. We keep a mapping table of SKU → product and variant GIDs, plus the inventory item.
  - **Updating existing products:** targeted mutations such as `productVariantsBulkUpdate` for prices, and `productUpdate` only for fields we own. We avoid `productSet` here because it *replaces* list fields: variants missing from the payload get deleted.
  - **Stock:** `inventorySetQuantities` at the mapped location, using its compare-and-set option (see below).
  - **Reconciliation:** `bulkOperationRunQuery` to export the store's current state.

## Webhooks

- **Subscriptions** are declared in the app config: `products/update`, `products/delete`, `inventory_levels/update` and `app/uninstalled`, plus the mandatory privacy (GDPR) webhooks that app review requires.
- **The handler stays thin.** It verifies the HMAC, answers `200` quickly and puts the event on a queue. A worker does the actual work.
- **Delivery is at-least-once and can arrive out of order.** We drop duplicates using the webhook/event ID header, and ignore events older than the `updated_at` we already have.
- **Webhooks can be missed,** so a scheduled **reconciliation job** compares Shopify against the central system and fixes any drift.
- **Changes from the central system** become jobs on the same queue (from its own events or a change feed). We push only fields whose hash has changed since the last sync.

## Rate limits

- **The GraphQL Admin API limits by query cost:** a leaky bucket per app and store, which refills a set number of points per second. Plus stores get a bigger bucket.
- **One queue per shop, with low concurrency.** One busy merchant can't starve the others, and each store's bucket is respected.
- **We read `extensions.cost.throttleStatus` on every response** and wait until enough points have refilled before sending the next call. On a `THROTTLED` error we retry with exponential backoff and jitter.
- **We batch:** many variants per mutation, bulk operations for anything big (first import, full resync), and only real diffs, never the whole catalog.

## Not overwriting the merchant's changes

1. **Field ownership.** Each field has an owner, which is configurable per shop.
   - **Central system:** SKU, price and stock, plus title if the shop chooses.
   - **Merchant:** description, images, SEO, tags, collections and compare-at price.
   - We never send fields the merchant owns. After creating a product, we stop touching them.
2. **Three-way check.** For every synced field we store the *last value we wrote*. Before writing:
   - If Shopify still has that value, the merchant hasn't touched the field, so we update it.
   - If Shopify's value is different, the merchant edited it. We **don't overwrite it**. We record a conflict and show it in the app ("Keep store value" / "Use central value" / "Always lock this field").
3. **Locks.** Each product and field can be locked. Locks are stored in an app-owned metafield (`$app:sync`), so they stay with the product.
4. **Stock is relative, not absolute.** Orders change stock all the time in Shopify. So we write with compare-and-set against the quantity we last saw. If it changed in the meantime, we re-read and apply the *change* from the central system instead of overwriting the number. That way orders aren't lost.
5. **Safety:** a dry-run mode that shows the diff before the first live sync, idempotency keys on jobs, and a sync log for each shop so every change can be traced and undone.
