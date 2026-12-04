import { parseSize } from "./parser.js";
import type { ByteUnit, DateFormat, TimeFormat } from "./settings.js";

function pad(n: number): string {
    return n.toString().padStart(2, "0");
}

/** The date of `date` in local time, e.g. 06/11/2026 or 26-11-06 */
export function formatDay(date: Date, format: DateFormat): string {
    const dd = pad(date.getDate());
    const mm = pad(date.getMonth() + 1);
    const yyyy = date.getFullYear().toString();
    const yy = yyyy.slice(-2);

    switch (format) {
        case "DD/MM/YYYY":
            return `${dd}/${mm}/${yyyy}`;
        case "DD/MM/YY":
            return `${dd}/${mm}/${yy}`;
        case "YYYY-MM-DD":
            return `${yyyy}-${mm}-${dd}`;
        case "YY-MM-DD":
            return `${yy}-${mm}-${dd}`;
    }
}

/** The time of `date` in local time, e.g. 14:05 or 2:05 PM */
export function formatTime(date: Date, format: TimeFormat): string {
    const minutes = pad(date.getMinutes());
    const hours = date.getHours();

    if (format === "24h") {
        return `${pad(hours)}:${minutes}`;
    }
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${h12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}

/** The date then the time of `date` in local time, e.g. 31/12/2026 14:05 */
export function formatDateTime(date: Date, dateFormat: DateFormat, timeFormat: TimeFormat): string {
    return `${formatDay(date, dateFormat)} ${formatTime(date, timeFormat)}`;
}

/** parseSize goes to the next unit every 1000 bytes (SI) */
const KILO = 1000;

/** A size in bytes with its unit: whole bytes, larger units keep 2 decimals ("512o", "1.50kB", "12.35Mo") */
export function formatSize(bytes: number, unit: ByteUnit): string {
    return parseSize(bytes, { unit, precision: bytes < KILO ? 0 : 2 });
}
