<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the Brazilian funnel isolated under `/br` with dedicated components and data so the existing storefront and checkout links remain unchanged.
- Brazilian checkout prices come from the shared server-validated catalog, never customer-supplied amounts, to prevent payment tampering.
- Guest Pix orders are private service-role records protected by hashed random access capabilities; persist no payer CPF, phone, or email locally.
- Freepay payment updates must be verified through its authenticated transaction lookup, including exact ID and amount, because its documented webhooks have no signature.
- Reserve each checkout request before contacting the Pix provider and retain uncertain reservations (5xx/timeouts) to avoid duplicate payment creation; only a provider refusal (4xx) frees the order for a retry.
- Brazilian card payments (and legacy Pix orders) use the Cakto API with project secrets and a self-managed token request, because Cakto's token endpoint rejects the grant_type field that the connector flow sends; a package without a Cakto offer ID falls back to its external checkout link.
- Brazilian card payments tokenize in the browser with the Cakto SDK and are confirmed via the Cakto order lookup; raw card data never reaches the server.
- The USD `/recharge` packages added after the original four link to hosted Cakto international checkout offers (a separate USD Cakto product), because the storefront has no Shopify variants for them.
- `/` is the Portuguese "Método COD" guide landing page; the Spanish quiz funnel entry lives at `/es`, so campaigns for each audience keep separate entry URLs.
- Método COD guide plans keep independent prices in `src/data/metodo-plans.ts` and reuse only the BR Cakto offer IDs, so BR recharge price changes do not alter the separate guide storefront.
- Generated BR Pix (awaiting payment, sent once at creation) and confirmed BR Pix and card sales are reported to UTMify, the latter from verified provider responses; campaign parameters are stored on the order, while payer contact details and documents are passed through without local persistence.
- Brazilian Pix is created through the Wiinpay API (`src/lib/wiinpay.*`, key in `WIINPAY_API_KEY`, sent in the body on creation and as Bearer on lookup; never log its response bodies); `provider_id` prefixes tell providers apart (`wp:` Wiinpay, `fp:` earlier Freepay Pix, `mp:` earlier Mercado Pago Pix, none = Cakto cards and oldest Pix), so no schema change was needed.
- Wiinpay notices are unsigned and undocumented: the webhook only triggers a lookup, and an order is paid when the lookup says PAID with a `total` (reais, gross) covering the stored price; `value` is the net after the fee.
- Mercado Pago notifications are unsigned triggers: the webhook and the checkout poll both call `confirmMpPayment`, which re-fetches the payment and checks order id, amount, BRL and Pix before marking it paid.

- BR recharge purchase buttons open the integrated `/br/checkout`; the catalog keeps the Kirvano `checkoutUrl` only as an unused alternative, and Método COD offer links stay separate.

- Freepay answers creation in cents but lookups in reais with zone-less Brasília dates, and rate-limits lookups (429): match the amount either way, parse dates as -03:00, and let only the webhook wait and retry.
