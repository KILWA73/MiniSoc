---
name: schema-markup-injector
description: |
  Generation of JSON-LD to help search engines index products and services accurately. Trigger when the user asks to "add schema markup", "generate JSON-LD",  "improve SEO", or "make this product searchable".
---

# Schema Markup Injector

## Workflow
1. **Schema Selection:** Identify the most relevant schema type (e.g., `Product`, `Service`, `Organization`, `Article`, `FAQPage`, `BreadcrumbList`).
2. **Data Mapping:** Extract required and recommended properties from the application's data objects.
3. **JSON-LD Generation:** Construct the valid JSON-LD structure using the standard `application/ld+json` format.
4. **Validation Check:** Verify the output against common Google Search console requirements (e.g., missing `review` or `aggregateRating` fields for Products).
5. **Output Format:** Provide the complete `<script type="application/ld+json">` block for inclusion in the `<head>` or body.