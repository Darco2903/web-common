import { describe, it, expect } from "vitest";
import { DATE_FORMATS, defaultByteUnit, formatDateTime, formatDay, formatSize, formatTime } from "../../src/index.js";

/** A day above 12 and an afternoon hour, so the order of the parts and the clock show */
const SAMPLE = new Date(2026, 11, 31, 14, 5);

//////////////////////////
// formatDay

describe("formatDay", () => {
    it("should write every date format", () => {
        const written = DATE_FORMATS.map((format) => formatDay(SAMPLE, format));
        expect(written).toEqual(["31/12/2026", "31/12/26", "2026-12-31", "26-12-31"]);
    });

    it("should pad the day and the month", () => {
        expect(formatDay(new Date(2026, 0, 6), "DD/MM/YYYY")).toBe("06/01/2026");
        expect(formatDay(new Date(2007, 0, 6), "YY-MM-DD")).toBe("07-01-06");
    });
});

//////////////////////////
// formatTime

describe("formatTime", () => {
    it("should write 24h with padded hours", () => {
        expect(formatTime(SAMPLE, "24h")).toBe("14:05");
        expect(formatTime(new Date(2026, 0, 1, 0, 7), "24h")).toBe("00:07");
    });

    it("should write 12h with AM and PM", () => {
        expect(formatTime(SAMPLE, "12h")).toBe("2:05 PM");
        expect(formatTime(new Date(2026, 0, 1, 9, 30), "12h")).toBe("9:30 AM");
    });

    it("should write midnight as 12 AM and noon as 12 PM", () => {
        expect(formatTime(new Date(2026, 0, 1, 0, 0), "12h")).toBe("12:00 AM");
        expect(formatTime(new Date(2026, 0, 1, 12, 0), "12h")).toBe("12:00 PM");
    });
});

//////////////////////////
// formatDateTime

describe("formatDateTime", () => {
    it("should write the date then the time", () => {
        expect(formatDateTime(SAMPLE, "DD/MM/YYYY", "24h")).toBe("31/12/2026 14:05");
        expect(formatDateTime(SAMPLE, "YYYY-MM-DD", "12h")).toBe("2026-12-31 2:05 PM");
    });
});

//////////////////////////
// formatSize

describe("formatSize", () => {
    it("should write bytes without decimals", () => {
        expect(formatSize(0, "B")).toBe("0B");
        expect(formatSize(23, "B")).toBe("23B");
        expect(formatSize(999, "o")).toBe("999o");
    });

    it("should keep 2 decimals from the kilobyte", () => {
        expect(formatSize(1000, "B")).toBe("1.00kB");
        expect(formatSize(1500, "o")).toBe("1.50ko");
        expect(formatSize(12_345_678, "B")).toBe("12.35MB");
    });
});

//////////////////////////
// defaultByteUnit

describe("defaultByteUnit", () => {
    it("should be octets in French, with or without a region", () => {
        expect(defaultByteUnit("fr")).toBe("o");
        expect(defaultByteUnit("fr-FR")).toBe("o");
        expect(defaultByteUnit("fr-CA")).toBe("o");
    });

    it("should be bytes in any other language", () => {
        expect(defaultByteUnit("en")).toBe("B");
        expect(defaultByteUnit("en-US")).toBe("B");
        expect(defaultByteUnit("de")).toBe("B");
    });
});
