---
name: translation-localization
description: |
  Use this skill for translating bulk text files, managing i18n localization files (JSON, PO, properties), handling pluralization/genders in software strings, and extracting translatable strings from source code. Triggers: "translate this JSON file", "generate the French locale", "how do I handle plurals in i18n", "translate this documentation to German", "extract strings for translation". Do NOT use for translating a casual, single sentence in chat (e.g., "how do you say hello in French") unless the user explicitly asks for a localization file format.
---

> Load "references/locale-formats.md" before proceeding.



# Translation & Localization

## Guidelines for Software Translation (i18n)

When translating text meant for software UIs, follow these critical rules:

1. **Preserve Variables and Placeholders:**
   - E.g., `Hello {{user_name}}` must remain `Bonjour {{user_name}}`.
   - E.g., `Found %d items` must remain `%d éléments trouvés`.
2. **Preserve HTML/Markdown:**
   - E.g., `Click <b>here</b>` must remain `Cliquez <b>ici</b>`.
3. **Handle Tone Appropriately:**
   - UI text is usually concise and neutral/professional.
   - For Spanish/French/German, default to the formal "You" (Usted / vous / Sie) unless the source app is clearly informal (e.g., a gaming app).
4. **Beware of String Length Constraints:**
   - German and French can be 20-30% longer than English. Keep translations as tight as possible if they are for a button or small UI element.



## File Format Handling

See `references/locale-formats.md` for format specifics.

When a user provides a file (like `en.json`) and asks for a translation (e.g., `fr.json`):
1. **Never alter the keys.** Only translate the values.
2. **Handle nested structures correctly.** Keep the exact JSON tree structure.
3. **If the file is large (>100 keys):** Consider warning the user about context limits and suggest a batching approach, or use the Python script to do a structured diff update if they just added new keys.
4. **Always output the translated file via `present_files`** (Do not dump a massive 500-line JSON chunk directly in chat).



## The `locale_tools.py` Script

The script `scripts/locale_tools.py` provides automated utilities for managing i18n files.

### 1. Identify Missing Translations (Diff)
Find keys that exist in the base `en.json` but are missing in `fr.json`.
```bash
python scripts/locale_tools.py --diff en.json fr.json
```

### 2. Extract Hardcoded Strings from Source Code
Scan code for strings that look like UI text but aren't wrapped in translation functions (e.g., `t('...')` or `i18n.t`).
```bash
python scripts/locale_tools.py --extract src/components/ --ext js,jsx --wrapper t
```



## RTL Language Support

When adding support for Arabic (`ar`), Hebrew (`he`), Persian (`fa`), or Urdu (`ur`), text direction must be handled explicitly. RTL is not just about flipping text — margins, icons, arrows, and layouts must mirror.

### Web (CSS)

```css
/* Set direction on the root element based on locale */
[dir="rtl"] {
  direction: rtl;
  unicode-bidi: embed;
}

/* ✅ Use logical CSS properties instead of physical (left/right) */
/* Physical (breaks RTL)       Logical (adapts automatically) */
margin-left: 8px;           /* → */ margin-inline-start: 8px;
padding-right: 16px;        /* → */ padding-inline-end: 16px;
border-left: 2px solid red; /* → */ border-inline-start: 2px solid red;
text-align: left;           /* → */ text-align: start;
```

```javascript
// React — set dir attribute based on current locale
const RTL_LOCALES = new Set(['ar', 'he', 'fa', 'ur']);

function App({ locale }) {
  const dir = RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';
  return <div dir={dir} lang={locale}>{/* content */}</div>;
}
```

```python
# Django — enable RTL on the html element
# In template:
# <html lang="{{ LANGUAGE_CODE }}" dir="{% if LANGUAGE_BIDI %}rtl{% else %}ltr{% endif %}">
# Django sets LANGUAGE_BIDI=True automatically for Arabic, Hebrew, etc.
```

### RTL Checklist
- [ ] `dir="rtl"` on root element when locale is RTL
- [ ] All `margin-left`/`right`, `padding-left`/`right` converted to logical properties
- [ ] Icons and arrows mirrored (e.g., back arrow `←` becomes `→` in RTL)
- [ ] Progress bars, carousels, and tab indicators flow right-to-left
- [ ] Phone numbers and numeric values stay LTR even in RTL context (`dir="ltr"` on number spans)
- [ ] Test with Chrome DevTools → Elements → Right-click → Force RTL direction

---

## Plural Forms Reference (CLDR Standard)

Different languages have different plural rules. Never assume only `one` and `other`:

| Category | Meaning | Example Languages |
|---|---|---|
| `zero` | Exactly 0 items | Arabic, Welsh |
| `one` | Singular (usually 1 item) | English, German |
| `two` | Exactly 2 items | Arabic, Welsh, Hebrew |
| `few` | Small number (2–4 typically) | Russian, Czech, Polish, Arabic |
| `many` | Larger number | Russian, Polish, Arabic |
| `other` | Default / catch-all | All languages have this |

### Examples

```json
// English — only one + other
{
  "items_count": {
    "one": "{{count}} item",
    "other": "{{count}} items"
  }
}

// Russian — requires one + few + many + other
{
  "items_count": {
    "one": "{{count}} товар",      // 1, 21, 31...
    "few": "{{count}} товара",     // 2-4, 22-24...
    "many": "{{count}} товаров",   // 5-20, 25-30...
    "other": "{{count}} товара"    // 0, fractions
  }
}

// Arabic — uses ALL 6 categories
{
  "items_count": {
    "zero": "لا عناصر",
    "one": "عنصر واحد",
    "two": "عنصران",
    "few": "{{count}} عناصر",   // 3-10
    "many": "{{count}} عنصراً",  // 11-99
    "other": "{{count}} عنصر"   // 100+
  }
}
```

> ⚠️ **Never use** `count === 1 ? 'item' : 'items'` in code — this breaks Arabic, Russian, Polish, and many others. Always use the i18n library's plural API (e.g., `t('items_count', { count })` with proper CLDR-keyed locale files).