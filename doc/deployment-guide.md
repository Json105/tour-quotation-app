# 部署指南

## 部署環境概覽

旅遊行程報價系統支援多種部署環境，從開發測試到正式生產，提供完整的部署解決方案。

## 環境需求

### 系統需求

- **Node.js**: 18.0 或以上版本
- **Yarn**: 1.22 或以上版本
- **記憶體**: 最少 2GB RAM (建議 4GB+)
- **硬碟空間**: 最少 5GB 可用空間
- **網路**: 對外網路連線 (用於 API 呼叫和 CDN)

### 瀏覽器支援

- **現代瀏覽器**: Chrome 88+, Firefox 85+, Safari 14+, Edge 88+
- **行動瀏覽器**: iOS Safari 14+, Chrome Mobile 88+

## 開發環境設定

### 本地開發環境

```bash
# 1. 複製專案
git clone <repository-url>
cd tour-quotation-app

# 2. 安裝依賴
yarn install

# 3. 環境變數設定
cp .env.example .env.local

# 4. 啟動開發伺服器
yarn dev

# 5. 開啟瀏覽器
# http://localhost:3000
```

### 環境變數配置

```bash
# .env.local
# 基本設定
NEXT_PUBLIC_APP_NAME=旅遊行程報價系統
NEXT_PUBLIC_APP_VERSION=1.0.0

# API 設定
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337

# 認證設定
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# 第三方服務
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
NEXT_PUBLIC_UPLOAD_URL=http://localhost:3000/api/upload

# 功能開關
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_ENABLE_ERROR_REPORTING=false
```

## 測試環境部署

### 使用 Docker 部署

```dockerfile
# Dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXTAUTH_URL=http://localhost:3000
    env_file:
      - .env.production
    depends_on:
      - strapi

  strapi:
    image: strapi/strapi:latest
    ports:
      - "1337:1337"
    environment:
      - DATABASE_CLIENT=sqlite
      - DATABASE_FILENAME=.tmp/data.db
    volumes:
      - strapi_data:/srv/app

volumes:
  strapi_data:
```

### 部署指令

```bash
# 建置 Docker 映像
docker-compose build

# 啟動服務
docker-compose up -d

# 檢查狀態
docker-compose ps

# 查看日誌
docker-compose logs -f app
```

## 正式環境部署

### Vercel 部署 (推薦)

#### 1. 自動部署設定

```bash
# 安裝 Vercel CLI
yarn global add vercel

# 登入 Vercel
vercel login

# 部署專案
vercel

# 設定正式環境
vercel --prod
```

#### 2. vercel.json 配置

```json
{
  "buildCommand": "yarn build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "functions": {
    "pages/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "env": {
    "NEXT_PUBLIC_APP_NAME": "旅遊行程報價系統",
    "NEXT_PUBLIC_API_BASE_URL": "https://your-domain.vercel.app/api"
  },
  "build": {
    "env": {
      "NODE_ENV": "production"
    }
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        }
      ]
    }
  ]
}
```

### AWS 部署

#### 1. EC2 部署

```bash
# 1. 連線到 EC2 實例
ssh -i your-key.pem ec2-user@your-ec2-ip

# 2. 安裝 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 3. 安裝 PM2
sudo yarn global add pm2

# 4. 複製專案
git clone <repository-url>
cd tour-quotation-app

# 5. 安裝依賴並建置
yarn install
yarn build

# 6. 使用 PM2 啟動
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 2. PM2 配置

```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "tour-quotation-app",
      script: "yarn",
      args: "start",
      cwd: "/path/to/tour-quotation-app",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      log_file: "/var/log/tour-quotation-app/combined.log",
      out_file: "/var/log/tour-quotation-app/out.log",
      error_file: "/var/log/tour-quotation-app/error.log",
      log_date_format: "YYYY-MM-DD HH:mm Z",
    },
  ],
};
```

### Nginx 反向代理設定

```nginx
# /etc/nginx/sites-available/tour-quotation-app
server {
    listen 80;
    server_name your-domain.com;

    # 重導向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 憑證設定
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # 安全標頭
    add_header X-Frame-Options SAMEORIGIN;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # 主要應用程式
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 靜態資源快取
    location /_next/static/ {
        alias /path/to/tour-quotation-app/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 圖片快取
    location /images/ {
        alias /path/to/tour-quotation-app/public/images/;
        expires 30d;
        add_header Cache-Control "public";
    }
}
```

## 資料庫設定

### Strapi 後端部署

#### 1. PostgreSQL 資料庫設定

```bash
# 安裝 PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# 建立資料庫和使用者
sudo -u postgres psql
CREATE DATABASE tour_quotation_db;
CREATE USER tour_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE tour_quotation_db TO tour_user;
\q
```

#### 2. Strapi 環境配置

```javascript
// config/database.js
module.exports = ({ env }) => ({
  connection: {
    client: "postgres",
    connection: {
      host: env("DATABASE_HOST", "localhost"),
      port: env.int("DATABASE_PORT", 5432),
      database: env("DATABASE_NAME", "tour_quotation_db"),
      user: env("DATABASE_USERNAME", "tour_user"),
      password: env("DATABASE_PASSWORD", "your_password"),
      ssl: env.bool("DATABASE_SSL", false),
    },
  },
});
```

## 監控與日誌

### 應用程式監控

#### 1. 健康檢查端點

```typescript
// pages/api/health.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const healthData = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.NEXT_PUBLIC_APP_VERSION,
  };

  res.status(200).json(healthData);
}
```

#### 2. 效能監控

```typescript
// lib/monitoring.ts
export const trackPerformance = (pageName: string) => {
  if (typeof window !== "undefined") {
    // 追蹤頁面載入時間
    const loadTime = performance.now();

    // 發送到監控服務
    sendMetrics({
      page: pageName,
      loadTime: loadTime,
      timestamp: Date.now(),
    });
  }
};
```

### 日誌管理

#### 1. 結構化日誌

```typescript
// lib/logger.ts
import winston from "winston";

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
    }),
    new winston.transports.File({
      filename: "logs/combined.log",
    }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  );
}

export default logger;
```

## 安全性配置

### HTTPS 和 SSL

#### 1. Let's Encrypt 憑證

```bash
# 安裝 Certbot
sudo apt install certbot python3-certbot-nginx

# 取得憑證
sudo certbot --nginx -d your-domain.com

# 自動更新憑證
sudo crontab -e
# 新增以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

### 安全標頭設定

#### 1. Next.js 安全配置

```javascript
// next.config.js
const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
];

module.exports = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};
```

## 備份策略

### 資料備份

#### 1. 資料庫備份

```bash
#!/bin/bash
# backup.sh

# 設定變數
DB_NAME="tour_quotation_db"
DB_USER="tour_user"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# 建立備份目錄
mkdir -p $BACKUP_DIR

# 執行備份
pg_dump -U $DB_USER -h localhost $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# 壓縮備份檔案
gzip $BACKUP_DIR/backup_$DATE.sql

# 刪除 7 天前的備份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

#### 2. 自動備份排程

```bash
# 設定 crontab
crontab -e

# 每日凌晨 2 點執行備份
0 2 * * * /path/to/backup.sh
```

### 應用程式備份

```bash
#!/bin/bash
# app-backup.sh

APP_DIR="/path/to/tour-quotation-app"
BACKUP_DIR="/backups/app"
DATE=$(date +%Y%m%d_%H%M%S)

# 建立備份目錄
mkdir -p $BACKUP_DIR

# 備份應用程式檔案
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  $APP_DIR

echo "App backup completed: app_backup_$DATE.tar.gz"
```

## 效能最佳化

### 建置最佳化

#### 1. Next.js 配置

```javascript
// next.config.js
module.exports = {
  // 啟用實驗性功能
  experimental: {
    optimizeCss: true,
    modern: true,
  },

  // 圖片最佳化
  images: {
    domains: ["your-domain.com"],
    formats: ["image/webp", "image/avif"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 天
  },

  // 壓縮設定
  compress: true,

  // PWA 設定
  pwa: {
    dest: "public",
    register: true,
    skipWaiting: true,
  },
};
```

### CDN 配置

#### 1. Cloudflare 設定

```javascript
// cloudflare-rules.js
const rules = [
  {
    pattern: "*.js",
    cache: "1y",
    compress: true,
  },
  {
    pattern: "*.css",
    cache: "1y",
    compress: true,
  },
  {
    pattern: "*.png,*.jpg,*.jpeg,*.gif,*.webp",
    cache: "30d",
    compress: true,
  },
];
```

## 故障排除

### 常見問題與解決方案

#### 1. 記憶體不足

```bash
# 檢查記憶體使用情況
free -h
ps aux --sort=-%mem | head -10

# 增加 swap 空間
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

#### 2. 建置失敗

```bash
# 清除快取
yarn cache clean
rm -rf .next
rm -rf node_modules

# 重新安裝依賴
yarn install

# 重新建置
yarn build
```

#### 3. 效能問題診斷

```bash
# Node.js 效能分析
node --prof app.js
node --prof-process isolate-*.log > processed.txt

# PM2 監控
pm2 monit
pm2 logs
```

## 更新和維護

### 零停機更新

#### 1. 藍綠部署

```bash
#!/bin/bash
# blue-green-deploy.sh

# 建置新版本
yarn build

# 啟動新實例 (綠色)
pm2 start ecosystem.config.js --name tour-quotation-app-green

# 等待健康檢查通過
sleep 30

# 切換流量到新實例
sudo nginx -s reload

# 停止舊實例 (藍色)
pm2 stop tour-quotation-app-blue
pm2 delete tour-quotation-app-blue

# 重新命名實例
pm2 restart tour-quotation-app-green --name tour-quotation-app-blue
```

### 定期維護

#### 1. 系統更新腳本

```bash
#!/bin/bash
# maintenance.sh

echo "開始系統維護..."

# 更新系統套件
sudo apt update && sudo apt upgrade -y

# 更新 Node.js 依賴
yarn upgrade

# 清理日誌檔案
find /var/log -name "*.log" -mtime +30 -delete

# 重新啟動服務
pm2 restart all

echo "系統維護完成"
```

這份部署指南涵蓋了從開發環境到正式環境的完整部署流程，包含安全性、監控、備份等重要環節，確保系統能夠穩定可靠地運行。
