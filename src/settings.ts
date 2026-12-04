import { DOMAIN } from "./consts.js";
import { deleteCookie, getCookies, setCookie } from "./cookie.js";

/**
 * Settings shared by every app of the domain, kept in cookies of the parent domain so a choice
 * made in one app applies to all of them. The names are fixed so every app uses the same cookies.
 */
export type SharedSetting = "theme" | "lang" | "dateFormat" | "timeFormat" | "byteUnit";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Never month first: the day or the year leads */
export const DATE_FORMATS = ["DD/MM/YYYY", "DD/MM/YY", "YYYY-MM-DD", "YY-MM-DD"] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];
export const DEFAULT_DATE_FORMAT: DateFormat = "DD/MM/YYYY";

export const TIME_FORMATS = ["24h", "12h"] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];
export const DEFAULT_TIME_FORMAT: TimeFormat = "24h";

/** Bytes are written "B", or "o" (octets) in French */
export const BYTE_UNITS = ["B", "o"] as const;
export type ByteUnit = (typeof BYTE_UNITS)[number];

/** The unit of a language ("fr", "fr-FR", "en"...), for apps to use until one is picked */
export function defaultByteUnit(locale: string): ByteUnit {
    return locale.split("-")[0].toLowerCase() === "fr" ? "o" : "B";
}

const MAX_AGE = 365 * 24 * 60 * 60; // 1 year, in seconds

const isBrowser = typeof window !== "undefined";

/** Saves the setting in a cookie of the parent domain, valid for 1 year */
export function saveSetting(name: SharedSetting, value: string): void {
    if (!isBrowser) return;
    setCookie(name, value, {
        path: "/",
        domain: DOMAIN,
        maxAge: MAX_AGE,
        sameSite: "Lax",
        secure: window.location.protocol === "https:",
    });
}

/**
 * The saved value of the setting when it is one of `values`, else `undefined`.
 *
 * The cookie is the source of truth: an invalid cookie is deleted, and localStorage is only read
 * to migrate once the value saved by older app versions (moved to the cookie, then removed).
 * Those versions could also write the cookie without max-age: when a localStorage value is left,
 * the valid cookie is written again for 1 year, so it does not end with the browser session.
 *
 * Several cookies can share the name (e.g. a host-only or deeper-path one listed before the parent
 * domain one): the first valid one wins, and the invalid ones are cleaned up without losing it.
 */
export function loadSetting<T extends string>(name: SharedSetting, values: readonly T[]): T | undefined {
    if (!isBrowser) return undefined;
    const isValid = (value: string | null | undefined): value is T => values.includes(value as T);

    const cookies = getCookies(name);
    const valid = cookies.find(isValid);
    if (valid !== undefined) {
        if (!cookies.every(isValid)) {
            // drop the host-only variant, then (re)write the parent domain one with the valid value:
            // this also overwrites an invalid parent domain cookie
            deleteCookie(name, { path: "/" });
            saveSetting(name, valid);
        } else if (localStorage.getItem(name) !== null) {
            // left by an older version, which may have written the cookie for the session only
            saveSetting(name, valid);
        }
        // a value left by an older version must not come back if the cookie expires
        localStorage.removeItem(name);
        return valid;
    }
    if (cookies.length > 0) {
        deleteCookie(name, { path: "/" });
        deleteCookie(name, { path: "/", domain: DOMAIN });
    }

    const stored = localStorage.getItem(name);
    if (isValid(stored)) {
        saveSetting(name, stored);
        localStorage.removeItem(name);
        return stored;
    }
    return undefined;
}
