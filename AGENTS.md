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
- Reserve each checkout request before contacting Freepay and retain uncertain reservations to avoid duplicate payment creation.
