// jest.setup.js
require("@testing-library/jest-dom");

// ==========================================
// 測試環境優化配置
// ==========================================

// 全域 React 設定
global.React = require("react");

// ==========================================
// Console 輸出管理
// ==========================================

// 保存原始的 console 方法
const originalConsole = {
  error: console.error,
  warn: console.warn,
  log: console.log,
};

// 定義需要完全抑制的訊息模式
const SUPPRESSED_PATTERNS = [
  // API 錯誤訊息 (這些是測試中的預期錯誤)
  /Failed to fetch.*:/,
  /Failed to create.*:/,
  /Failed to update.*:/,
  /Failed to delete.*:/,
  /新增行程失敗:/,
  /更新行程失敗:/,
  /Error fetching.*:/,
  /Error creating.*:/,
  /Error updating.*:/,
  /Error deleting.*:/,
  /無法更新.*資料.*:/,

  // React 18 相關警告
  /Warning: An update to.*inside a test was not wrapped in act/,
  /When testing, code that causes React state updates should be wrapped into act/,

  // React DOM 相關警告
  /Warning: React does not recognize.*prop on a DOM element/,
  /Warning: validateDOMNesting/,

  // Jest/Testing Library 相關
  /Consider adding an error boundary to your tree to customize error handling behavior/,
  /The above error occurred in.*component/,
];

// 檢查訊息是否應該被抑制
function shouldSuppressMessage(message) {
  if (typeof message !== "string") return false;

  return SUPPRESSED_PATTERNS.some((pattern) => {
    if (pattern instanceof RegExp) {
      return pattern.test(message);
    }
    return message.includes(pattern);
  });
}

// 自定義 console.error
function customConsoleError(...args) {
  const message = args[0];

  // 檢查是否為物件形式的錯誤
  if (typeof message === "object" && message?.message) {
    if (shouldSuppressMessage(message.message)) {
      return; // 抑制
    }
  }

  // 檢查字串形式的錯誤
  if (shouldSuppressMessage(message)) {
    return; // 抑制
  }

  // 對於其他錯誤，使用原始 console.error
  originalConsole.error(...args);
}

// 自定義 console.warn
function customConsoleWarn(...args) {
  const message = args[0];

  if (shouldSuppressMessage(message)) {
    return; // 抑制
  }

  // 對於其他警告，使用原始 console.warn
  originalConsole.warn(...args);
}

// ==========================================
// 測試生命週期 Hooks
// ==========================================

beforeAll(() => {
  // 覆蓋 console 方法
  console.error = customConsoleError;
  console.warn = customConsoleWarn;
});

afterAll(() => {
  // 恢復原始 console 方法
  console.error = originalConsole.error;
  console.warn = originalConsole.warn;
  console.log = originalConsole.log;
});

beforeEach(() => {
  // 每個測試前的清理工作
  jest.clearAllTimers();
});

afterEach(() => {
  // 每個測試後的清理工作
  jest.clearAllTimers();
  jest.clearAllMocks();
});

// ==========================================
// 測試助手函數
// ==========================================

// 全域測試助手 - 等待異步操作完成
global.waitForAsyncOperations = async () => {
  return new Promise((resolve) => setTimeout(resolve, 0));
};

// 全域測試助手 - 抑制特定測試的 console 輸出
global.suppressConsoleInTest = (testFn) => {
  return async (...args) => {
    const originalError = console.error;
    const originalWarn = console.warn;

    console.error = () => {};
    console.warn = () => {};

    try {
      return await testFn(...args);
    } finally {
      console.error = originalError;
      console.warn = originalWarn;
    }
  };
};

// ==========================================
// 環境變數設定
// ==========================================

// 設定測試環境變數
process.env.NODE_ENV = "test";
process.env.NEXT_PUBLIC_API_URL = "http://localhost:1337";

// ==========================================
// 全域 Mock 設定
// ==========================================

// Mock fetch 為測試環境準備
global.fetch = jest.fn();

// Mock IntersectionObserver (Chakra UI 需要)
global.IntersectionObserver = jest.fn(() => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  unobserve: jest.fn(),
}));

// Mock ResizeObserver (某些 Chakra UI 元件需要)
global.ResizeObserver = jest.fn(() => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  unobserve: jest.fn(),
}));

// ==========================================
// Jest 配置微調
// ==========================================

// 設定更長的測試超時時間 (對於複雜的元件測試)
jest.setTimeout(10000);

// 自定義 matcher 用於更好的測試體驗
expect.extend({
  toBeInDocument(received) {
    const pass =
      received && received.closest && received.closest("body") !== null;
    return {
      message: () => `expected element ${pass ? "not " : ""}to be in document`,
      pass,
    };
  },
});
