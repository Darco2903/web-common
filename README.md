# web-common

## Description

This package contains common functionality for web applications such as pretty printing, date formatting, cookie handling, animation utilities, and more.

> Note: This package utilizes the [**@darco2903/secondthought**](https://www.npmjs.com/package/@darco2903/secondthought) package for certain functions that involve time values, providing enhanced capabilities for handling and manipulating time-related data. While its use is not mandatory, it is recommended for optimal safety and reliability when working with time values.

## Installation

```bash
npm install @darco2903/web-common
```

## Shared settings

Settings shared by every app of the domain (`*.darco2903.fr`), stored in cookies of the parent domain so a choice made in one app applies to all of them.

```ts
import {
    BYTE_UNITS,
    DATE_FORMATS,
    DEFAULT_DATE_FORMAT,
    DEFAULT_TIME_FORMAT,
    THEMES,
    TIME_FORMATS,
    type Theme,
    defaultByteUnit,
    loadSetting,
    saveSetting,
} from "@darco2903/web-common";

const theme: Theme = loadSetting("theme", THEMES) ?? "system";
saveSetting("theme", "dark");

const LOCALES = ["en", "fr"] as const; // the languages the app has texts for
const lang = loadSetting("lang", LOCALES) ?? "en";
saveSetting("lang", "fr");

const dateFormat = loadSetting("dateFormat", DATE_FORMATS) ?? DEFAULT_DATE_FORMAT;
const timeFormat = loadSetting("timeFormat", TIME_FORMATS) ?? DEFAULT_TIME_FORMAT;
// until one is picked, the unit follows the language
const byteUnit = loadSetting("byteUnit", BYTE_UNITS) ?? defaultByteUnit(lang);
```

- `saveSetting(name, value)` writes the cookie.
- `loadSetting(name, values)` returns the saved value when it is one of `values`, else `undefined` (the app picks its default).
  - Several cookies can share the name (e.g. a host-only or deeper-path one listed before the parent domain one): the first valid one is returned. Invalid ones are deleted (host-only and parent domain, `path=/`), and when a valid one exists it is written again on the parent domain so it is never lost.
  - When there is no valid cookie, a valid value in `localStorage` under the same key (saved by older app versions) is moved once to the cookie and removed from `localStorage`. When the cookie is valid, a leftover `localStorage` key is removed and the cookie is written again for 1 year (older versions could write it without `max-age`, so it would end with the browser session).
  - Side effects: `loadSetting` may write and delete cookies and remove the `localStorage` key. Values are compared as stored, they are not URI-decoded.
- Outside a browser both functions do nothing.

### Cookie contract

Apps that cannot use this package (or read the cookie before it loads, e.g. an inline script against theme flashes) must follow the same contract:

| Cookie       | Values                                                                         |
| ------------ | ------------------------------------------------------------------------------ |
| `theme`      | `system`, `light`, `dark` (`THEMES`)                                           |
| `lang`       | a language code, e.g. `en`, `fr` (each app validates it against its own list)  |
| `dateFormat` | `DD/MM/YYYY`, `DD/MM/YY`, `YYYY-MM-DD`, `YY-MM-DD` (`DATE_FORMATS`)            |
| `timeFormat` | `24h`, `12h` (`TIME_FORMATS`)                                                  |
| `byteUnit`   | `B`, `o` (`BYTE_UNITS`); none until picked, the unit of the language applies  |

- Plain string values, not encoded.
- `domain`: the parent domain (`DOMAIN`: `darco2903.fr` on `www.darco2903.fr`, the host itself on `localhost`/`127.0.0.1`), `path=/`.
- `max-age`: 1 year (31536000 seconds), `samesite=Lax`, `secure` on https.
- Read the cookie by its exact name (`getCookie` does): `lang` must not match a `language` cookie.

## Formatting

Dates, times and sizes written the way the shared settings say:

```ts
import { formatDateTime, formatDay, formatSize, formatTime } from "@darco2903/web-common";

const date = new Date(2026, 11, 31, 14, 5);
formatDay(date, "DD/MM/YYYY"); // "31/12/2026"
formatTime(date, "12h"); // "2:05 PM"
formatDateTime(date, "YYYY-MM-DD", "24h"); // "2026-12-31 14:05"

formatSize(512, "o"); // "512o", whole bytes
formatSize(1_500_000, "B"); // "1.50MB", 2 decimals from the kilobyte
```

- Dates and times are in local time. `defaultByteUnit(locale)` gives the unit of a language: `o` in French (`fr`, `fr-FR`...), `B` otherwise.
