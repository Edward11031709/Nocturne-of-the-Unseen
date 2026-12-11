# 快速推出路線圖

原則：先有完整、可玩的短體驗，再擴充內容與美術規模。

## Phase 0 — 專案骨架
- [x] 建立私有 GitHub 專案
- [x] 暫定中英雙語名稱與語言策略
- [x] 明確 MVP 與快速推出原則
- [ ] 選定並驗證引擎與 HTML/桌面發布路徑
- [x] 建立可重現的專案結構與 Git 版本紀錄（GitHub main）

## Phase 1 — Vertical Slice（首個可玩版本）
- [x] 基地/準備介面（簡化原型）
- [x] 兩個原創異常領域（午夜觀測站、沉沒鐘樓；第二區完成第一區後解鎖）
- [x] 觀察、線索、規則推理與風險選擇（初版）
- [x] 成功撤離、失序/代價與部分成功結果（初版）
- [x] 禁忌物回收、鑑定與配置 UI（兩件遺物，各有實際效果）
- [x] 夥伴契約與協同（無聲引路者：推理低語、失序減免、羈絆）
- [x] 返回基地、評級結算、洞察獎勵與研究解鎖入口
- [x] 繁中/英文切換與瀏覽器 localStorage 簡易存檔（非雲端）

## Phase 2 — 可公開測試
- [x] 基本操作與新手引導（v0.3.0 步驟式光圈引導：進場→拾取→選取→使用道具）
- [x] 手遊化呈現與密室機關玩法（v0.3.0：庭院主畫面、底部導航、道具系統、三種小遊戲、規則試煉）
- [ ] 確認無阻斷流程的 bug
- [ ] 玩家回饋入口與簡短問卷
- [ ] 授權、隱私、平台要求檢查
- [ ] 發布測試版（平台待評估）

## Phase 3 — 依回饋擴充
- [x] 第一章三個規則怪談領域（v0.4.0：午夜列車、雨夜旅館、深夜便利商店；序章兩區定位為教學）
- [x] 無障礙跑馬燈視覺提示＋震動開關（v0.4.0，靜音完全可玩）
- [x] 星雲美術與收藏養成（v0.5.0：原創圖內嵌、獲得演出、圖鑑、等級／強化／材料／每日委託／登入獎勵、調查力）
- [ ] 閉館圖書館（下一章，目前為鎖定預告）
- 更多禁忌物與夥伴
- 成長分支與基地功能
- 美術、音效、可及性與效能提升
- 評估是否需要 2D/3D 雙模式、多人或更大世界

## v0.6.0（2026-12-11）
- 手遊殼介面、規則拼圖去考試化、文字三層化、IP 系列化（四系列編號／套裝／三名新夥伴／吉祥物星糰／IP_BIBLE）。設計研究原則寫入 PRODUCT_SPEC 決策紀錄。
- 後續候選（依研究）：單房 3 條牽連規則、每日委託 3 選 2 同構核心循環、升級預覽新動詞、遺物重訪舊場景找例外、夥伴記得玩家選擇。

## 發版門檻
首發不追求內容龐大；追求一段完整、有趣、可理解、可重玩的體驗。任何付費、重大架構轉向或不可逆資料操作需先確認。

## Prototype notes (2026-12-10)
- `index.html` committed to main as a single-file browser prototype.
- JavaScript syntax checked with `new Function`; passed. This is static syntax validation, not a browser interaction test.
- The short scenario is not yet a full 10–20 minute vertical slice; expand investigation choices and replayability after first smoke test.
- Hosting is not configured/verified yet. Private repository does not automatically mean a public playable URL.
