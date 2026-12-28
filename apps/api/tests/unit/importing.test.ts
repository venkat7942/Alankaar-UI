import { expect, it } from "vitest";
import { rateOf } from "@/services/duty";
import { code128 } from "@/utilities/barcode";

it("a barcode has a start, a right check digit and a stop", () => {
  const widths = code128("Wikipedia")!;
  // Start, 9 letters and the check digit take 11 units each; the stop takes 13.
  expect(widths.reduce((a, b) => a + b, 0)).toBe(11 * 11 + 13);
  // The published check value for this word in set B is 88.
  expect(widths.slice(-13, -7).join("")).toBe("421211");
  expect(widths.slice(0, 6).join("")).toBe("211214");
  expect(widths.slice(-7).join("")).toBe("2331112");
});
it("a letter outside the barcode is refused", () => {
  expect(code128("కంచి")).toBeNull();
  expect(code128("")).toBeNull();
});
it("the longest known customs code wins, however it is written", () => {
  const rates = [
    { hs_code: "7117", duty_bp: 1100 },
    { hs_code: "711719", duty_bp: 2100 },
  ];
  expect(rateOf("7117.19.9000", rates)?.duty_bp).toBe(2100);
  expect(rateOf("7117.90", rates)?.duty_bp).toBe(1100);
  expect(rateOf("5007.20", rates)).toBeNull();
  expect(rateOf("", rates)).toBeNull();
});
