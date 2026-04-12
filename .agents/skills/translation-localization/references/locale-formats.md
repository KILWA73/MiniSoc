# Localization Format Reference

Guide to handling variations in common i18n file formats.

---

## 1. JSON (Most Common, React/Vue/Angular)

**Structure:** Key/Value pairs. Can be flat or heavily nested.
**Rules:**
- ONLY translate values. NEVER translate keys.
- Retain exact nesting structure.

**Variable Interpolation Types:**
- Handlebars: `{{name}}`
- i18next: `{{name}}` or `$t(key)`
- FormatJS/ICU: `{name}`
- printf: `%s`, `%d`

---

## 2. Pluralization (ICU Message Format)

When translating plurals, many frameworks use the ICU Message Format.
The translator must adapt to the target language's plural rules (e.g., Arabic has 6 plural forms, English has 2, Japanese has 1).

**English Structure:**
```json
"itemsCount": "{count, plural, =0 {No items} one {One item} other {# items}}"
```

**French Structure (0 is singular in FR):**
```json
"itemsCount": "{count, plural, =0 {Aucun élément} one {Un élément} other {# éléments}}"
```

---

## 3. Gettext (.po / .pot)

Standard format for PHP, WordPress, Python, C.
- `msgid` = The source string (DO NOT MODIFY).
- `msgstr` = The translated string (MODIFY THIS).
- Lines starting with `#` are comments (context). Placeholders often use `%s`.

```po
# src/login.c:132
msgid "Invalid password provided for user %s."
msgstr "Mot de passe invalide fourni pour l'utilisateur %s."
```

---

## 4. Android XML (`strings.xml`)

- Only translate text inside the node.
- Preserve XML structure, including `name` and `translatable="false"`.
- Android strings must escape `'` as `\'` and `"` as `\"`.

```xml
<!-- Source -->
<string name="welcome">Welcome to the app!</string>
<string name="app_name" translatable="false">MyApp</string>

<!-- Target -->
<string name="welcome">Bienvenue dans l\'application !</string>
<string name="app_name" translatable="false">MyApp</string>
```

---

## 5. iOS Strings (`.strings` / `.stringsdict`)

- Follows the `"key" = "value";` format.
- Semicolons are mandatory.
- Variables use `%@` for strings, `%d` for integers.

```c
"welcome_user" = "Welcome back, %@!";
```
