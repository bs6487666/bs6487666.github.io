/**
 * ============================================================
 * 個人工具站設定檔 (site-config.js)
 * ============================================================
 * 僅公開展示 SnipeClock（搶票懸浮時鐘）與 RamGuard（CPU / RAM 懸浮監控）。
 * 如需補上下載連結（GitHub Releases / Repo），直接填入各專案的 links 即可。
 */

window.SITE_CONFIG = {
  // 基本資料（僅保留公開資訊）
  profile: {
    brand: "BS.TOOLS",
    name: "bs6487666",
    englishName: "bs6487666",
    avatarText: "BS",
    avatarImage: "",
    role: "輕量工具開發者",
    status: "精簡公開版・收錄桌面與行動端懸浮小工具",
    headline: "極輕量、無廣告的懸浮工具集。",
    bio: "這裡只放我自己平常在用的輕量懸浮小工具——主打免肥大背景程序、點擊穿透、零廣告，開起來就能直接派上用場。",
    location: "Taiwan (UTC+8)",
    timezone: "Asia/Taipei",
    email: "", // 留空則自動隱藏 Email 區塊
  },

  // 主題設定
  theme: {
    defaultMode: "dark",
    accent: "#6366f1",
  },

  // 關於區塊（僅聚焦於這兩款公開工具的設計理念）
  about: {
    story:
      "市面上的懸浮時鐘與系統效能監控不是廣告太多、就是後台常駐過重。這裡整理了兩款自製的輕量替代方案：一款專攻毫秒級搶票對時，一款專攻低負載系統監控與當機前紀錄。",
    nowTitle: "設計原則",
    nowItems: [
      "極輕量運行：Windows 端採用單檔 PowerShell + WPF，無需安裝肥大主程式",
      "不干擾操作：支援點擊穿透（Click-through）與快速鍵隱藏／鎖定",
      "零廣告與純本機運作：不內嵌廣告 SDK，紀錄檔僅保存於本機",
    ],
    tags: [
      "PowerShell WPF",
      "Android Kotlin",
      "Click-Through Overlay",
      "SNTP / HTTP Sync",
      "System Monitor",
      "Zero Ads",
    ],
  },

  // 公開專案（僅公開懸浮時鐘與 CPU / RAM 監控）
  projects: [
    {
      id: "snipe-clock",
      title: "SnipeClock — 搶票懸浮時鐘",
      category: "懸浮時鐘",
      status: "Android + Windows",
      year: "2026",
      summary:
        "專為搶票與限量搶購打造的高精度毫秒懸浮時鐘，支援 SNTP／目標網站換秒校時、手動毫秒偏移與點擊穿透。",
      description:
        "跨平台高精度搶票懸浮時鐘，提供 Android（Kotlin APK）與 Windows（單檔 PowerShell WPF）雙版本。\n\n【核心特色】\n• 雙模式精準校時：支援 SNTP（預設 time.stdtime.gov.tw，可切換 time.google.com / pool.ntp.org）與目標網站 HTTP HEAD 換秒對齊。\n• 手動毫秒偏移：可自由設定 +ms（提前點擊）或 -ms（延後微調），對應不同網路延遲。\n• 倒數警示：最後 5 秒與 1 秒變色／震動提醒，節奏一目了然。\n• 點擊穿透懸浮：Android 採用 WindowManager 輕量懸浮層與安全透明度鎖定；Windows 版按 Ctrl+Shift+L 切換點擊穿透、Ctrl+Shift+H 隱藏或顯示控制面板。",
      tags: ["Android Kotlin", "PowerShell WPF", "SNTP 校時", "點擊穿透", "毫秒精度"],
      links: [
        // 之後有公開 Repo 或 Release 下載連結可直接取消註解填入：
        // { label: "下載 Android APK", url: "https://github.com/bs6487666/...", primary: true },
        // { label: "下載 Windows 版", url: "https://github.com/bs6487666/..." },
      ],
      gradient: ["#6366f1", "#06b6d4"],
    },
    {
      id: "ram-guard",
      title: "RamGuard — CPU / RAM 懸浮監控",
      category: "系統監控",
      status: "Windows v2",
      year: "2026",
      summary:
        "極輕量 Windows 置頂效能監控條，即時顯示 CPU、GPU、RAM 與 Commit 提交量，自動揪出吃記憶體元兇並寫入當機黑盒子 Log。",
      description:
        "針對 Windows 16GB 等高負載情境打造的單檔 PowerShell + WPF 懸浮效能監控工具，免安裝、雙擊 .bat 無黑窗啟動。\n\n【核心特色】\n• 即時關鍵指標：同畫面監控 RAM、虛擬記憶體 Commit（總提交量）、CPU 與 GPU 狀態，自動貼齊螢幕邊緣不切字。\n• 精準揪出元兇：自動合併同名多行程，並以 Commit（Private Bytes）排序抓出躲在分頁檔裡的吃記憶體大戶，同時偵測非分頁集區（Non-paged Pool）異常。\n• 警戒提醒：RAM 達 78% 變黃、88% 變紅並發出警示音，提早存檔止損。\n• 當機黑盒子 Log：每 2 秒即時 flush 紀錄系統負載與前幾名耗資源程式至本機 CSV，即使當機重開也能回溯前幾秒案發現場。\n• 快捷鍵控制：Ctrl+Shift+L 切換點擊穿透鎖定、Ctrl+Shift+H 隱藏／顯示。",
      tags: ["Windows WPF", "PowerShell", "CPU / RAM / GPU", "Commit 追蹤", "黑盒子 Log"],
      links: [
        // 之後有公開 Repo 或 Release 下載連結可直接取消註解填入：
        // { label: "下載 Windows v2", url: "https://github.com/bs6487666/...", primary: true },
      ],
      gradient: ["#10b981", "#3b82f6"],
    },
  ],

  // 網頁小工具區（留空時首頁會自動隱藏此區塊，未來要加純前端工具再填入即可）
  tools: [],

  // 更新日誌（僅記錄公開工具動態）
  notes: [
    {
      id: "note-public-launch",
      date: "2026-12-13",
      tag: "公開上架",
      title: "公開收錄 SnipeClock 懸浮時鐘與 RamGuard 系統監控",
      excerpt: "精簡公開網站內容，目前僅展示懸浮時鐘與 CPU / RAM 監控兩款自製工具。",
      content:
        "網站目前僅公開兩款日常最常用的輕量懸浮工具：\n\n1. SnipeClock（搶票懸浮時鐘）：Android + Windows 雙平台毫秒校時與穿透懸浮。\n2. RamGuard（CPU / RAM 懸浮監控 v2）：Windows 單檔 WPF 監控條，支援 Commit 排序抓元兇與每 2 秒即時黑盒子 CSV 紀錄。\n\n後續若有新增其他公開小工具或開放下載連結，會再統一更新於此頁面。",
    },
  ],

  // 社群與外部連結（url 留空就不會顯示）
  socials: [
    { label: "GitHub", url: "https://github.com/bs6487666", handle: "@bs6487666" },
  ],
};
