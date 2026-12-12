# Data and Control Flow

Owner: Engineering
Status: active
Last verified: 2026-12-11

1. Build: photos to generated JSON (and resized orbit copies in `public/orbit/`, not committed; the JSON files are committed) to prerendered routes.
2. Configure: product page selections to `OrderProvider.addLine` to the saved draft.
3. Restore: on mount, drafts are validated and repriced; drafts older than three days prompt the customer.
4. Print: `OrderForm` renders the sheet and calls `window.print()`; the saved draft is cleared.
5. Quote: `QuoteForm` opens a `mailto:` link.

`OrderProvider` owns every order mutation.
