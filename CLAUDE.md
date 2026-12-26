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
- 技能體系（第 5 輪）：`D.TREES` 三條（A 飛彈快遞／B 量子光線／C 3D列印）各 7 節點，每個 `D.SKILL_COST`＝NT$7 解鎖、免費重置退錢，存 `S.skillNodes`；遊戲裡用 `has(id)`（`R.sk`）判斷。每條第 1 個是主動（`D.SKILLS`＋`G.SKILL_FX`，放 3 個欄位 `S.loadout.skills`），其他被動。數值全在 `D.SK`；「1 顆子彈」＝`R.st.dmg`。飛彈 `R.missiles`、紫光束是 `R.bullets` 裡 `beam:1`（藍紫線段，跟敵彈洋紅圓點區分）、無人機 `R.drones`（過關保留）、假飛機 `R.decoy`。能量條目前沒用途。
- 驗證：puppeteer 用 file:// 載入 `index.html`，只檢查 page error／console error 與腳本斷言，**不截圖**。`G.game.step(dt)` 可以直接快轉模擬。
- 畫面文字用 `G.t('繁中原文')`（第 11 輪起 5 語系：繁中／简中／en／ja／ko，翻譯在 `lang/*.js`）。**新增或改字串後**跑 `node tools/i18n.js --missing` 補 en/ja/ko，再用有 opencc 的 python 跑 `PYTHON=... node tools/i18n.js` 重產簡中；index.html 靜態字用 `data-i18n`。
- 畫布內部解析度＝240×400 × K（2～5，依顯示大小，game.js `fit()`），draw 開頭 `setTransform(K)`，邏輯座標不變；文字才會銳利。
- 神秘模式密碼 `D.SECRET_CODE`。
- 第 4 輪：背景＝`js/terrain.js`（地面借《貓狗裝盔甲》地表配色 `D.BIOMES`，每關依 Boss 區域 `D.STAGE_BIOME`，上方柔和天空漸層＋雲）。敵方子彈一律 `D.EBULLET` 洋紅，地形／粒子／掉落物不要用這個色系。分數＝台幣（`S.money` 錢包，`R.score` 本局），整備有「商店」分頁：部件 `price`（`need` 到了才上架，`S.owned`）、子彈 Power 保底 `S.powerLv`（`D.POWER_SHOP`）。部件副能力：機頭 critDmg、翅膀 atk 攻速、尾翼 crit 暴率。
- 第 8 輪：小怪除了盔甲貓狗，還有《貓狗裝盔甲》大世界 29 種小怪（`js/mob-pixels.js`＝`G.MOB_PIXELS`，那邊 `G.A.mob(id,0)` 輸出；**不要放比武大會的怪**），`D.ENEMIES` 裡 `kind: 'px'`，每關名單 `D.STAGE_MOBS`，每波重複 `D.SPAWN_MUL` 批。整備只有組裝（含購買、Power 保底）／外觀／技能三頁，沒有獨立商店。外觀 `S.look`（`G.game.look()`），能力值只看 `S.loadout`。選關：`S.lastStage`／`S.maxStage`。部件每部位 10 組（第 8 輪新增 n5~n10 等，配色在 art.js）。技能可學提示 `.blink`（`D.SKILL_HINT_N`）。
- 第 11 輪：沒有能量條了。技能傷害一律 1 顆子彈（`D.SK`）。技能體系開關 `S.treeOn` 最多 `D.TREE_MAX`＝2 個，`has()` 只認開啟體系；主動欄位 `D.SKILL_SLOTS`＝2。紫光束每彈射 ×`SK.bounceMul`、雙縫額外光束 ×`SK.slitMul`（`b.mul`）。**在 `R.missiles`／`R.bullets` 的 filter 途中新增東西要小心**：已改成 filter 前換新陣列、結束再接回，別改回直接 filter。神秘碼另送 `D.SECRET_MONEY`。
- 第 12 輪：部件只影響速度／愛心／閃避（`D.PART_TIERS`，機頭＝速度＋閃避），只有第 1～5 組有差、之後都是第 5 組數值（純外觀）；傷害／攻速／暴率／暴傷固定 `D.BASE_STATS`。敵人血量 `D.TOUGH_MUL`＝1.2、每關 +`D.STAGE_HP_STEP`＝12%。莽撞飛彈＝飛彈速度 ×`SK.recklessSpeed`。
- 第 13 輪：基礎傷害 5；小怪也有血量 `mobHp()`（`D.MOB_HP`×每 `D.MOB_HP_EVERY` 關 +1，最多 `D.MOB_HP_MAX` 發），不再一發死；每波 `D.SPAWN_MUL`＝9 批。量子力學本身不反彈，反彈只看量子糾纏 `SK.entangleBounce`＝2；量子穿隧是固定 +1（`SK.tunnelFlat`）。量化交易往下射。lang/*.js 只保留目前用到的 key（改字串後補翻譯、清舊句）。
- 第 15 輪：小怪血量 1～10 關 1 發、11 關起 2 發（`D.MOB_HP_EVERY`＝10、`MOB_HP_MAX`＝2）。木頭人訓練場：`game.train()`／`trainSet`／`trainRun`／`trainReset`，phase 'train'、`R.train`（n、pw、auto、run、total、time、br）；木頭人是 `R.enemies` 裡 `dummy:1`。**新增傷害來源要設 `TAG`**（子彈/光束 `tag`、飛彈 `o.tag`、`explode(..., tag)`），名稱在 `D.DMG_SRC` 或技能 id。
- 第 16 輪：小怪中心進畫面內才打得到（`onScreen(e)`，飛彈不追畫面外的怪）；第 `D.MOB_GRACE_FROM`＝11 關起進畫面 `D.MOB_GRACE`＝1 秒內血最低留 1（`e.vt`）。部件不看關卡（`partUnlocked` 一律 true），有錢就能買。清除進度用 `wiping` 旗標擋住 reload 時的 `save()`。
- 第 17 輪：新增 D 伐木電鋸狗／E 不孤單砲台體系（共 5 條，仍最多開 2 個）。圓鋸 `R.orbit`（依 Power 套 `D.ORBIT`）＋`R.saws`（飛出去、碰邊反彈，`hits` WeakMap 控制同目標打擊間隔）；砲台 `R.turrets`（過關保留，`src` E2 佔 Power+1 名額）。D2 或 E2 學了本體就不發射子彈。D7 HP+1 用 `R.hpB`。`roll(units, beam, flat, cadd)`，子彈／飛彈可帶 `flat`、`cadd`。
- 第 18 輪：傭兵 `R.merc`（存檔 `S.merc`：owned／on／tree／look）。傭兵用「單機狀態互換」：`CTX` 列的欄位（pl、sk、st、tm、drones、party、aura、decoy、orbit、saws、turrets、bullets、missiles…）存在 `R.merc.c`，`asMerc(fn)` 執行期間跟 R 上的本機版本互換，所以技能程式碼不用分本機／傭兵。**新增「每架飛機各自一份」的狀態要加進 `CTX`、`mkMerc`、`mercClear`**；只有共用的東西（敵人、敵彈、爆炸 blasts、特效）留在 R。傭兵技能＝本機在 `S.merc.tree` 那個體系已解鎖的節點（不看 treeOn），能力值 `D.DEFAULT_LOADOUT`，Power 跟本機共用 `R.power`，外觀 `A.mercPlane()` 強制鐵灰＋金。陣亡 `D.MERC.revive` 秒復活、新一關直接復活、訓練場沒有傭兵。敵人約 `D.MERC.aimChance` 瞄傭兵。第 20 關起精英血量 `eliteHp()`（不再成長且 ≤ `game.dps()`×`D.ELITE_KILL_T`）。無人機被打後 `d.inv`＝`SK.droneInv` 秒無敵、期間照樣擋子彈。技能分頁體系順序新的在上（`[...D.TREES].reverse()`）。底部列分兩行（整備＋傭兵／主動技能）。
- 第 19 輪：傭兵最多 2 台：`R.mercs[]`（每台有 `i`）、存檔 `S.mercs[]`（舊 `S.merc` 自動轉成第 1 台），取代第 18 輪的 `R.merc`／`S.merc`。單台用 `asMerc(M, fn)`、全部用 `eachMerc(fn)`；換上來期間 `R.inMerc`＝那一台，本機在 `R.inMerc.c.pl`。價格、顏色依台數放在 `D.MERC.price`／`color`／`ui`。傭兵介面在「整備 → 傭兵」分頁，底部只有一排：整備＋主動技能。
- 第 20 輪：砲台每台飛機全部加起來最多 `SK.turretCap`＝15 座（第 21 輪；其中 `src: 'E2'` 另受 Power+1 限制）；`beamCap` 只算光束。砲台飛彈（tag `E6`）的飛彈加成用 `misHas(id, tag)`，會吃本機開啟的飛彈快遞體系。學了 D2 的圓鋸傭兵在 `mercMove` 走近戰（`melee`）。噴火顏色 `D.FLAME`：本機藍、傭兵 1 紅、傭兵 2 綠。`R.hp` 永遠是本機的。
- 第 22 輪：第 6 條體系 F「死靈術式」。每架飛機各自一份：`R.minions`（k＝F2／F4／F5，機型與光束等級在 `D.MINION`）、`R.legion`（亡者軍團剩餘秒數）、`R.bshield`（骨骸盾牌數），都在 `CTX`。擊殺觸發在 `necroKill`（`killEnemy` 裡），AI 在 `stepMinions`，擋子彈在 `necroBlock`。召喚物光束帶 `mn: 1`（另算 `minionBeamCap`），骨矛是 `R.missiles` 裡 `bone: 1`（另算 `spearCap`、不吃飛彈加成）。注意無人機的欄位名 `slot: 'F'`（肉盾）跟體系 F 無關。
