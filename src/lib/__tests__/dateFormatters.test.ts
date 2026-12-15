// dateFormatters 單元測試
import {
  parseLocalDateTime,
  formatToLocalDateTime,
  formatDate,
  formatDateSimple,
  formatFlightDate,
} from "../dateFormatters";

describe("parseLocalDateTime", () => {
  it("正確解析 YYYY-MM-DD", () => {
    const d = parseLocalDateTime("2025-07-01");
    expect(d.getFullYear()).toBe(2025);
    expect(d.getMonth()).toBe(6); // 0-based
    expect(d.getDate()).toBe(1);
  });
  it("正確解析 YYYY-MM-DDTHH:mm", () => {
    const d = parseLocalDateTime("2025-07-01T15:30");
    expect(d.getFullYear()).toBe(2025);
    expect(d.getMonth()).toBe(6);
    expect(d.getDate()).toBe(1);
    expect(d.getHours()).toBe(15);
    expect(d.getMinutes()).toBe(30);
  });
  it("遇到錯誤格式回傳當前時間", () => {
    const before = Date.now();
    const d = parseLocalDateTime("invalid-date");
    expect(d.getTime()).toBeGreaterThanOrEqual(before);
  });
});

describe("formatToLocalDateTime", () => {
  it("正確格式化 Date 物件", () => {
    const d = new Date(2025, 6, 1, 15, 30);
    expect(formatToLocalDateTime(d)).toBe("2025-07-01T15:30");
  });
});

describe("formatDate", () => {
  it("正確格式化日期（公開頁）", () => {
    expect(formatDate("2025-07-01")).toMatch(/7\/1/);
  });
});

describe("formatDateSimple", () => {
  it("正確格式化日期（確認單）", () => {
    expect(formatDateSimple("2025-07-01")).toBe("2025年7月1日");
  });
});

describe("formatFlightDate", () => {
  it("正確格式化航班日期", () => {
    expect(formatFlightDate("2025-07-01T08:00")).toBe("2025年7月1日");
  });
});
