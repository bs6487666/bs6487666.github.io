# 個人懸浮工具集網站 (Personal Website - Public Release)

零依賴、純靜態的個人工具展示網站，目前**僅公開收錄**：
1. **SnipeClock（搶票懸浮時鐘）** — Android Kotlin APK ＋ Windows PowerShell WPF
2. **RamGuard（CPU / RAM 懸浮監控 v2）** — Windows 單檔 PowerShell WPF

其餘私人與非公開專案皆已移除，不會出現在任何前端檔案中。

## 專案結構

```text
personal-website/
├── index.html               # 主站入口（工具專案、關於、更新日誌、聯絡）
├── styles.css               # 主站樣式（深淺色主題、搜尋列、多連結彈窗）
├── app.js                   # 主站邏輯（公開版自動隱藏編輯器、空區塊自動隱藏）
├── site-config.js           # 集中設定檔（僅含 SnipeClock 與 RamGuard）
├── server.mjs               # 本機預覽伺服器（支援子目錄自動對應 index.html）
└── tools/
    ├── shared/              # 預留給未來線上小工具的共用主題外殼
    └── _template/           # 預留給未來線上小工具的複製範本
```

## 本機啟動預覽

```bash
node server.mjs
```

打開 `http://localhost:3000` 即可預覽（部署上 GitHub Pages 後，右上角的「試改內容」按鈕會自動隱藏）。

## 補上下載連結

打開 `site-config.js`，在 `snipe-clock` 或 `ram-guard` 的 `links` 陣列填入 GitHub Releases 或下載網址，卡片與彈窗就會自動出現下載按鈕：

```js
links: [
  { label: "下載 Windows 版", url: "https://github.com/bs6487666/...", primary: true },
]
```
