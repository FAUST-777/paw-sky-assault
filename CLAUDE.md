# 飛機旅行 — 給 Claude 的工作規則

## 同步
- 開工前：`git fetch`，切到 `dev` 並拉到最新（`git checkout dev && git pull`）。
- 每次改完：commit 後 push 到 `dev`。
- 不要直接 push `main`：用戶說「上版／上板／部署」才把 `dev` 合併進 `main` 並 push（main 自動部署到 Vercel；`vercel.json` 關掉了 dev 分支部署）。
- 正式網址：https://paw-sky-assault.vercel.app（Vercel 已連 GitHub，push main 自動部署）
- 不要 push `claude/` 開頭的分支。

## 每輪改動
- 寫進 `DEVELOPMENT_LOG.md`「第 N 輪」：需求原文、做法、驗證。
- 數值、名稱集中在 `js/data.js`；像素圖在 `js/art.js`（字串陣列，不用外部圖片）。
- 關底 Boss 沿用《貓狗裝盔甲》（~/meowoof-knights）的 14 隻王：`js/boss-pixels.js` 直接從那個 repo 複製（G.BOSS_PIXELS），那邊有新 Boss 圖要同步時重新複製，`D.BOSSES` 的 id 要對得上。
- **目前沒有聲音**（用戶指定第一版不要 BGM／音效），不要自己加。
- 飛機是組裝的（第 3 輪）：`D.PARTS` 機頭＝子彈傷害、機身＝愛心數、翅膀＝速度、尾翼＝閃避率（夾在 `D.DODGE_MIN`~`D.DODGE_MAX`＝1~50%）；`need`＝通過第幾關解鎖（存 `S.cleared`）。存檔 `S.loadout`。一般小怪一發死，只有 `elite` 精英與 Boss 算血量（×`D.ELITE_HP_MUL`）並跳傷害數字。
- 技能是預留的：`D.SKILLS`（data.js）放名稱／冷卻／能量花費，`G.SKILL_FX[id]`（game.js）寫效果，`locked: false` 才會啟用；玩家在「整備」把技能池裡的技能放進 3 個欄位（`S.loadout.skills`）。能量 `R.energy` 打怪 +4、打倒 Boss 補滿。
- 驗證：puppeteer 用 file:// 載入 `index.html`，只檢查 page error／console error 與腳本斷言，**不截圖**。`G.game.step(dt)` 可以直接快轉模擬。
- 畫面文字用 `G.t('繁中原文')`，目前只有繁中。
- 神秘模式密碼 `D.SECRET_CODE`。
- 第 4 輪：背景＝`js/terrain.js`（地面借《貓狗裝盔甲》地表配色 `D.BIOMES`，每關依 Boss 區域 `D.STAGE_BIOME`，上方柔和天空漸層＋雲）。敵方子彈一律 `D.EBULLET` 洋紅，地形／粒子／掉落物不要用這個色系。分數＝台幣（`S.money` 錢包，`R.score` 本局），整備有「商店」分頁：部件 `price`（`need` 到了才上架，`S.owned`）、子彈 Power 保底 `S.powerLv`（`D.POWER_SHOP`）。部件副能力：機頭 critDmg、翅膀 atk 攻速、尾翼 crit 暴率。
