// jest.config.js
module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom", // 改為 jsdom
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"], // 新增 setupFilesAfterEnv
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          jsx: "react-jsx", // 確保 ts-jest 處理 JSX
        },
      },
    ],
  },
  // 如果你在專案中使用了路徑別名 (例如 '@/(.*)'),
  // 請取消註解並修改下面的 moduleNameMapper 設定以匹配你的設定
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
