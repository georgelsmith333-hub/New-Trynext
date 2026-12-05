# Pending live-data changes (NOT applied, NOT auto-run)

These files are **proposals for the owner to review and run deliberately**.

- They live outside `lib/db/migrations/`, because the API runs every `.sql` file in
  that folder automatically on deploy. Nothing here executes by itself.
- Run them yourself in the Neon SQL editor (or ask Claude/Manus to run them after you
  approve), **in order**, and always run the read-only report first.
- Each change file is guarded: it aborts with an error unless exactly the expected
  number of rows match, so it cannot silently change the wrong products.
- None of them touches orders, payments, customers, stock, prices, settings or schema.
- Take a Neon branch/backup first, as for any production edit.

| Order | File | Type | What it does |
| --- | --- | --- | --- |
| 1 | `01_image_health_report.sql` | read-only | Shows which live products have no image, one image, stock photos, external-host images, shared pictures, or the "Birthaay" artwork |
| 2 | `02_fix_duplicate_long_sleeve_image.sql` | guarded update | Gives "Modern Geometric Long Sleeve" its own picture (`longsleeve_abstract.png`) instead of sharing one with "Artistic Brush Stroke Long Sleeve" |

Not yet written because they need an owner decision first (see
`claude/AUDIT_AND_POLISH_PLAN_2026-12-05.md`): moving the 60 externally hosted images
to Trynext storage, replacing the 9 stock-photo base products, recategorising the
dress-shirt images, and replacing the "Birthaay" artwork (the products table has no
active/hidden flag, so a bad image can only be replaced, not hidden).
