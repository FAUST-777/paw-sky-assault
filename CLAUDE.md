# 飛機旅行 — 給 Claude 的工作規則

## 同步
- 開工前：`git fetch`，切到 `dev` 並拉到最新（`git checkout dev && git pull`）。
- 每次改完：commit 後 push 到 `dev`。
- 不要直接 push `main`：用戶說「上版／上板／部署」才把 `dev` 合併進 `main` 並 push（main 自動部署到 Vercel；`vercel.json` 關掉了 dev 分支部署）。
- 正式網址：尚未接 Vercel（預計 paw-sky-assault.vercel.app，用戶回家用的電腦再接）
- 不要 push `claude/` 開頭的分支。

## 每輪改動
- 寫進 `DEVELOPMENT_LOG.md`「第 N 輪」：需求原文、做法、驗證。
- 數值、名稱集中在 `js/data.js`；像素圖在 `js/art.js`（字串陣列，不用外部圖片）。
- 關底 Boss 沿用《貓狗裝盔甲》（~/meowoof-knights）的 14 隻王：`js/boss-pixels.js` 直接從那個 repo 複製（G.BOSS_PIXELS），那邊有新 Boss 圖要同步時重新複製，`D.BOSSES` 的 id 要對得上。
- **目前沒有聲音**（用戶指定第一版不要 BGM／音效），不要自己加。
- 技能是預留的：`D.SKILLS`（data.js）放名稱／冷卻／能量花費，`G.SKILL_FX[id]`（game.js）寫效果，`locked: false` 才會啟用。能量 `R.energy` 打怪 +4、打倒 Boss 補滿。
- 驗證：puppeteer 用 file:// 載入 `index.html`，只檢查 page error／console error 與腳本斷言，**不截圖**。`G.game.step(dt)` 可以直接快轉模擬。
- 畫面文字用 `G.t('繁中原文')`，目前只有繁中。
- 神秘模式密碼 `D.SECRET_CODE`。
