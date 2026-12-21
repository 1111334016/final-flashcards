# CLAUDE.md — 期末英文片語＆閱讀閃存卡網站

這份文件是本專案的完整規格書。開始任何工作前請先讀完，所有功能都以這份文件為準。

---

## 1. 給 Claude Code 的工作守則

- **一律用繁體中文**和使用者溝通，包含說明、問題、commit 訊息以外的所有回覆。
- 使用者有一點程式基礎，但**第一次用 Claude Code 做網站**：
  - 執行指令前，先用一句話說明這個指令在做什麼。
  - 一次只做一個階段（見第 12 節），做完後告訴使用者**怎麼在瀏覽器檢查成果**，等使用者確認再進行下一階段。
  - 需要使用者到網站後台（GitHub、Firebase）操作時，寫出逐步點擊說明。
- **只做規格裡有的功能**。規格沒寫清楚的地方，先問使用者，不要自己發明。
- **不要修改 `src/data/` 裡的題目內容**（錯字也不要改），除非使用者明確要求。
- **費用安全**：本專案只能使用 Firebase 免費方案（Spark）。絕對不要建議升級 Blaze、綁定帳單帳戶，或使用 Cloud Functions、Cloud Storage 等需要付費方案的服務。
- 每完成一個階段，用 git commit 一次，訊息用英文簡短描述，例如 `feat: browse mode for phrases`。
- 遇到錯誤時，先用白話解釋原因，再修正。

---

## 2. 專案概述

給同班同學準備英文期末考用的網站，部署在 GitHub Pages，用手機或電腦開連結即可使用。

期末考考法：
- 看英文片語 → 寫中文意思
- 看英文例句 → 寫中文翻譯
- 閱讀選擇題：題目和選項與考卷一模一樣，但選項順序隨機

三大功能：**閱覽**、**測驗**、**匿名派對**。整個網站需要 Google 登入才能使用（收藏紀錄跟著帳號走）。

---

## 3. 技術架構

| 項目 | 選擇 |
|---|---|
| 框架 | Vite + React（JavaScript，不用 TypeScript） |
| 路由 | `react-router-dom` 的 **HashRouter**（GitHub Pages 重新整理才不會 404） |
| 樣式 | 純 CSS + CSS 變數（方便做深色模式），不使用 UI 套件 |
| 後端 | Firebase（**Spark 免費方案**）：Authentication（Google 登入）＋ Cloud Firestore |
| Firebase SDK | `firebase` 套件，使用模組化寫法（`import { getAuth } from 'firebase/auth'`） |
| 小球動畫 | `<canvas>` ＋ 自己寫的簡單物理（漂浮、碰牆反彈、球與球碰撞），不另裝物理引擎 |
| 左右滑動 | Pointer events 自己實作，不另裝套件 |
| 部署 | GitHub Actions → GitHub Pages |

- repository 名稱預設 `final-flashcards`，`vite.config.js` 的 `base` 設為 `'/final-flashcards/'`。若使用者改了 repo 名稱，要一起改。
- Firebase 設定（`firebaseConfig`）直接寫在 `src/firebase.js`。這段設定公開是正常的，資料安全由 Firestore 安全規則負責（第 10 節）。

### 建議資料夾結構

```
src/
  data/
    phrases.json        # 42 個片語（已提供，勿改內容）
    readings.json       # 9 篇故事、36 題（已提供，勿改內容）
  firebase.js           # Firebase 初始化
  contexts/
    AuthContext.jsx     # 登入狀態、使用者名稱
    FavoritesContext.jsx# 收藏（存 Firestore）
    ThemeContext.jsx    # 深色模式
    QuizContext.jsx     # 測驗進行中的狀態
  pages/
    LoginPage.jsx
    SetupNamePage.jsx
    browse/  BrowseHome.jsx  PhraseList.jsx  PhraseDetail.jsx  ReadingList.jsx  StoryPage.jsx
    quiz/    QuizSetup.jsx  QuizRun.jsx  QuizResult.jsx  QuizReview.jsx
    party/   PartyPage.jsx
  components/
    BottomNav.jsx  TopBar.jsx  SettingsMenu.jsx  FlipCard.jsx  ReadingCard.jsx  Star.jsx  ...
  utils/
    shuffle.js  distribute.js  inAppBrowser.js
  styles/
    theme.css
.github/workflows/deploy.yml
firestore.rules
```

---

## 4. 資料格式

### `src/data/phrases.json`
陣列，共 42 筆，每個片語 2 個例句，共 84 個例句。

```json
{
  "id": "p01",
  "no": 1,
  "date": "2026-11-09",
  "phrase": "a shot in the dark",
  "meaning": "亂槍打鳥",
  "examples": [
    { "id": "p01-e1", "en": "I didn't know my plan would work; ...", "zh": "我只是在亂槍打鳥，..." },
    { "id": "p01-e2", "en": "...", "zh": "..." }
  ]
}
```

- 每個片語的日期都不同，但原始檔案順序不是按日期排的（例如 37～42 號是 9、10 月），**顯示時一律依 `date` 由舊到新排序**。

### `src/data/readings.json`
陣列，共 **9 篇故事**、每篇 4 題、共 **36 題**，已依日期由舊到新排序。

```json
{
  "id": "s01",
  "date": "2026-10-05",
  "title": "Jack and the Beanstalk",
  "questions": [
    {
      "id": "s01-q1",
      "question": "What did Jack get in exchange for his cow?",
      "options": ["a golden box ...", "a silver box ...", "a bronze box ...", "a copper box ..."],
      "answerIndex": 3
    }
  ]
}
```

選填欄位：
- `note`：答案的補充說明，作答後和閱覽時顯示在正確答案下方，例如 Samson 第 3 題「which was symbolized by his long hair」。

資料說明：The Birds 第 4 題原本的選項 (D) 是「both B and C」，選項打亂後字母會對不上，所以已經依使用者決定改寫成「both his scepter and his girlfriend」。所有題目的選項都可以打亂。

### ID 規則
- 片語：`p01`～`p42`
- 例句：`p01-e1`、`p01-e2`……
- 閱讀題：`s01-q1`……
- 收藏與測驗都用這些 ID 記錄。

---

## 5. 整體版面與共通元件

### 5-1 登入流程（進網站第一步）
1. 未登入時，任何網址都導向 **登入頁**。
2. 登入頁：網站名稱、一句說明、**「使用 Google 登入」** 按鈕。
   - 使用 `signInWithPopup` ＋ `GoogleAuthProvider`。
   - 登入狀態使用預設的 `browserLocalPersistence`，同一台裝置之後不用再登入。
3. **App 內建瀏覽器偵測**（`utils/inAppBrowser.js`）：User-Agent 含 `Line/`、`Instagram`、`FBAN`、`FBAV`、`Messenger`、`; wv)` 時，不顯示登入按鈕，改顯示：
   - 「請點右上角 ⋯，選擇『用預設瀏覽器開啟』或用 Chrome／Safari 開啟」
   - 一個 **「複製網址」** 按鈕
4. 登入後檢查 Firestore `users/{uid}` 有沒有 `displayName`：
   - 沒有 → **設定名稱頁**：一個輸入框（1～20 字，去除前後空白，可與別人重複）＋「確認」按鈕。
   - 有 → 進入閱覽首頁。

### 5-2 底部導覽列
- 固定在畫面最下方，所有登入後的頁面都看得到（測驗進行中也顯示）。
- 由左到右：**閱覽**、**測驗**、**匿名派對**，目前所在的那個要有明顯的選取樣式。

### 5-3 頂部列與設定
- 每頁頂部：左邊是返回按鈕（有上一層時才顯示）或頁面標題，右上角是 **齒輪**。
- 齒輪選單：
  - **修改名稱**：與設定名稱頁相同的輸入規則。
  - **外觀**：跟隨系統／淺色／深色，存在 `localStorage`（各裝置各自設定）。
  - **登出**
- 有星星的頁面，星星放在齒輪左邊。

### 5-4 深色模式
- 用 CSS 變數定義顏色，`<html data-theme="light|dark">` 切換。
- 「跟隨系統」時依 `prefers-color-scheme` 決定，系統切換時即時跟著變。
- 所有頁面、卡片、小球畫面在兩種模式下都要清楚好讀。

### 5-5 版面
- 手機優先（寬度 360px 起），電腦上內容置中，最大寬度約 640px。
- 按鈕的點擊範圍至少 44×44px。

---

## 6. 收藏機制

- 收藏存在 Firestore `users/{uid}`（第 10 節），換裝置用同一個 Google 帳號登入，收藏都在。
- 三種收藏，各自獨立：
  - `favPhrases`：片語 ID
  - `favExamples`：例句 ID
  - `favQuestions`：閱讀題 ID
- 切換收藏使用 `arrayUnion`／`arrayRemove`，畫面要立即更新（樂觀更新），不用等伺服器回應。
- 用 `onSnapshot` 監聽 `users/{uid}`，其他裝置的變更會同步過來。

---

## 7. 閱覽模式

### A1 閱覽首頁
- 兩個大按鈕：**片語**、**閱讀**。

### A2 片語清單
- 42 個片語依日期由舊到新排序，**依月份分組**，組標題例如「2026 年 11 月」。
- 每列顯示：日期（小字）、英文片語。**不顯示中文意思**。
- 列的右側顯示星星，代表**片語本身**是否收藏，亮起＝已收藏。
  - **星星可以直接點**，切換片語本身的收藏，不會進入詳情頁（點擊事件要 `stopPropagation`，星星的點擊範圍至少 44×44px）。
  - 點列的其他地方才進入詳情頁。
  - 在「只看收藏」模式下點星星取消收藏時，該列**先不消失**（避免畫面跳動），切換篩選或重新進入清單時才更新。
- 清單上方有切換：**全部｜只看收藏**。
- 切到「只看收藏」時，旁邊出現 **下拉選單**：
  - **片語＋例句**（預設）：片語本身或它任一個例句有收藏，就列出這個片語。
  - **只看片語**：只列出片語本身有收藏的。
  - **只看例句**：只列出有例句被收藏的。
- 「只看收藏」時，每列用小標籤標出收藏了哪些項目，例如 `★片語`、`★例句 1`、`★片語 ★例句 2`。標籤只顯示符合目前下拉選項的項目。
- 沒有符合的項目時，顯示「還沒有收藏的項目」。
- 從詳情頁返回時，維持原本的切換、下拉選項和捲動位置。

### A3 片語詳情頁
- 頂部：返回、齒輪。
- 整個片語是一張閃存卡，內容由上而下：
  1. 英文片語（大字）＋ 右側星星（收藏片語本身）
  2. 中文意思
  3. 例句 1（英文）＋ 右側星星
  4. 例句 1 中文翻譯
  5. 例句 2（英文）＋ 右側星星
  6. 例句 2 中文翻譯
- **從「全部」進入**：顯示全部內容。
- **從「只看收藏」進入**：只顯示收藏的項目，依下拉選項篩選：
  - 片語＋例句：顯示有收藏的片語區塊（第 1、2 項）和有收藏的例句（英文＋中文）。
  - 只看片語：只顯示第 1、2 項。
  - 只看例句：顯示片語英文當作標題（不顯示中文意思），下面只列收藏的例句。
  - 在此頁取消收藏時，該項目**先不消失**（避免畫面跳動），離開頁面後清單才更新。
- **左右滑動**切換上一個／下一個片語，只在目前清單（含篩選）範圍內切換。
  - 閃存卡式滑動動畫：卡片跟著手指移動並微微傾斜，放開後飛出，露出底下的下一張。
  - 不放 ‹ › 箭頭按鈕；電腦上用滑鼠左右拖曳卡片切換。
  - 顯示位置，例如「3 / 42」。
  - 到第一個或最後一個時，不能再往前或往後。

### A4 閱讀清單
- 9 篇故事依日期由舊到新排列。
- 每列顯示：故事名稱、日期（小字）、「4 題」。
- 上方有切換：**全部｜只看收藏**（閱讀沒有下拉選單）。
- 「只看收藏」時，只列出有收藏題目的故事，並顯示收藏數，例如「★ 2」。

### A5 故事頁
- 頂部：返回、故事名稱、齒輪。
- **從「全部」進入**：
  - 右上方有 **「收藏全部」** 按鈕；整篇都已收藏時變成 **「取消全部」**。
  - 下面依序列出每一題的卡片：
    - 題號＋題目
    - 四個選項，維持原始順序，標 (A)～(D)
    - 正確選項用綠色標示
    - 有 `note` 時，在選項下方顯示補充說明
    - 每張卡右上角一顆星星，可單題收藏
- **從「只看收藏」進入**：
  - 只顯示收藏的題目卡，內容同上。
  - **每張卡左上角標示故事名稱**（題目的出處）。
  - 取消收藏時，卡片先不消失，離開頁面後才更新。

---

## 8. 測驗模式

### B1 測驗設定頁
- **範圍**（可複選，至少勾一個）：☐ 片語　☐ 例句　☐ 閱讀
- **☐ 只考收藏的題目**
  - 片語範圍 → `favPhrases`；例句範圍 → `favExamples`；閱讀範圍 → `favQuestions`。
  - 勾選後，某個已勾選的範圍沒有收藏時，在該範圍旁顯示「沒有收藏的題目」，並不能開始，直到使用者取消勾選該範圍或取消「只考收藏」。
- **題數方式**（切換鈕）：**分別設定**｜**總題數**（預設）
  - **分別設定**：每個勾選的範圍各一個數字輸入框，預設 20，旁邊有「全部」按鈕。
  - **總題數**：一個數字輸入框，預設 20，旁邊有「全部」按鈕。
  - 每個範圍旁顯示目前可用題數，例如「片語（共 42）」。
  - 輸入超過可用題數時，自動改成最大值，並顯示提示。
  - 輸入 0、空白或非數字時，「開始」按鈕無法按。
- **開始** 按鈕。

#### 總題數分配規則（`utils/distribute.js`）
1. 依勾選範圍分配比例：
   - 三個都勾：片語 34%、例句 33%、閱讀 33%
   - 勾兩個：各 50%
   - 勾一個：100%
2. 用「最大餘數法」轉成整數，總和必須剛好等於總題數。餘數相同時，依 片語 → 例句 → 閱讀 的順序優先。
   - 例：20 題 → 6.8／6.6／6.6 → **7／7／6**
3. 某範圍可用題數不夠時，該範圍取最大值，不足的題數依 片語 → 例句 → 閱讀 的順序補給其他還有題目的範圍。
4. 總題數超過所有範圍可用題數的總和時，改成總和並提示。
5. 請為這個函式寫單元測試（例如用 Vitest），至少涵蓋上面的例子和題目不夠的情況。

#### 出題順序
- **先考完片語，再考例句，最後考閱讀**。
- 每個範圍內，從題庫隨機抽出指定數量，順序也隨機。

### B2 測驗畫面共通
- 頂部顯示：目前段落（片語／例句／閱讀）和進度，例如「片語　5 / 20」，進度以整次測驗計算。
- 左上角 **「結束」** 按鈕：跳出確認視窗「確定要結束嗎？這次的作答不會保存」，確定後回到 B1。
- 測驗狀態只存在記憶體中，重新整理頁面就結束（可接受）。
- **每張卡片的右上角都有星星**，顯示目前這一題是否已收藏，點一下即可收藏或取消：
  - 片語卡 → 收藏片語本身（`favPhrases`）
  - 例句卡 → 收藏該例句（`favExamples`）
  - 閱讀卡 → 收藏該題（`favQuestions`）
- 星星在卡片正面、背面都看得到，翻面時位置不變。建議放在翻轉元素之外，或兩面各放一顆並同步狀態。
- 點星星**不會翻面**、不會選中選項、也不會跳下一題（`stopPropagation`）。
- 錯題複習（B6）中的卡片也一樣有星星。
- 若是「只考收藏」的測驗，在測驗中取消收藏，**不會**把該題從本次測驗移除。

### B3 片語卡／例句卡（翻頁閃存卡）
- **片語卡**：正面是英文片語，背面是中文意思。
- **例句卡**：
  - 正面是英文例句，**左上角標籤顯示所屬片語的英文**（不顯示片語的中文意思）。
  - 背面是該例句的中文翻譯。
- 背面只放中文翻譯，不放其他內容。
- 點擊卡片翻面，有 **3D 翻頁動畫**（`rotateY`，約 0.5 秒）。再點一下翻回正面。
- 卡片下方由左到右三個按鈕：**熟**、**不熟**、**不會**。正面或背面都可以按。
- 按下後立刻進入下一張，下一張從正面開始。換卡時不可閃現下一張的背面（換卡時重置翻面狀態且不播放動畫）。
- 計分：「熟」= 答對；「不熟」、「不會」= 答錯。

### B4 閱讀卡
- **左上角標籤顯示故事名稱**。
- 題目，下面四個選項按鈕。
  - 選項順序每次出題都隨機打亂。
  - 選項依顯示順序重新標 (A)～(D)。
- 沒有熟、不熟、不會按鈕。
- 點選一個選項後鎖定，不能再改：
  - 答對：該選項變綠。
  - 答錯：選的變紅，正確答案變綠。
  - 有 `note` 時，在下方顯示補充說明。
- 作答後才出現 **「下一題」** 按鈕，由使用者自己按。

### B5 結果頁（只在第一輪結束後出現）
- 大字顯示**第一輪正確率**：`Math.round(答對 / 總題數 × 100)%`，下方顯示「答對 X / N」。
- **錯題清單**，依範圍分區（沒有錯題的區不顯示）：
  - **片語**：每個錯的片語一列，顯示英文片語。
  - **例句**：每個錯的例句一列，顯示英文例句（太長時以省略號截斷）。
  - **閱讀**：**每篇故事只列一次**，格式為「故事名稱 × 錯 N 題」。
- 點擊錯題：
  - 片語 → 只顯示英文片語和中文意思（不顯示例句），含星星可收藏。
  - 例句 → 顯示英文例句、中文翻譯、所屬片語（英文＋中文意思），含星星。
  - 故事 → 顯示這篇故事中答錯的題目卡（題目、原始順序選項、正確答案綠色、note），每題有星星。
  - 看完按返回回到結果頁。
- 底部按鈕：
  - **「錯題複習」**：全部答對時不顯示。
  - **「結束」**：回到 B1。

### B6 錯題複習
- 題目是上一輪答錯的題目，順序重新打亂；閱讀題的選項也重新打亂。
- 依然 片語 → 例句 → 閱讀 的順序分段。
- 片語卡、例句卡：按「熟」就移出；按「不熟」或「不會」就留到下一輪。
- 閱讀題：答對就移出；答錯就留到下一輪。
- 每輪結束時顯示中間頁：「這輪還有 N 題沒答對」＋「繼續」按鈕。
- 全部移出後顯示 **「全部完成！🎉」**，按鈕回到 B1。
- 複習的結果**不影響** B5 的正確率。
- 複習中一樣有「結束」按鈕（同 B2）。

---

## 9. 匿名派對

### C3 派對主畫面
- 頂部：「歡迎，{使用者名稱}」、齒輪。
- 中間：全螢幕的 `<canvas>` 小球區域（扣掉頂部列、輸入區、底部導覽列）。
- 底部輸入區：
  1. 心情顏色選擇：6 個顏色圓點，中間有對應的表情符號，選中的有外框，下面一行小字顯示心情名稱。必須先選才能送出。
  2. 文字輸入框：最多 100 字，顯示字數「37 / 100」。
  3. **送出** 按鈕：空白或只有空格時不能按。

#### 心情顏色
| key | 名稱 | emoji | 顏色 |
|---|---|---|---|
| `happy` | 開心 | 😊 | 黃 `#FFD54F` |
| `calm` | 平靜 | 😌 | 藍 `#64B5F6` |
| `sad` | 難過 | 😢 | 紫 `#9575CD` |
| `angry` | 生氣 | 😠 | 紅 `#E57373` |
| `nervous` | 緊張 | 😰 | 橘 `#FFB74D` |
| `normal` | 普通 | 🙂 | 綠 `#81C784` |

#### 小球行為
- 每則訊息是一顆小球，球的顏色就是心情顏色，中間顯示對應的表情符號，**球上不顯示訊息文字**。
- 小球緩慢漂浮、碰到邊界反彈、球與球之間碰撞後彈開，動作柔和。
- 球的大小依畫面寬度調整，手機上半徑約 20～28px；球很多時自動縮小，才有空間漂浮。
- 最多顯示**最新 100 顆**。超過時，最舊的球淡出消失。
- 新訊息即時出現（Firestore `onSnapshot`），新球從畫面下方浮上來。
- **自己發的球**有一圈淡淡的白色外框，只有自己看得到。判斷方式：訊息 ID 在自己的 `users/{uid}.myMessageIds` 裡。
- **點一下小球** → 彈出卡片顯示：和小球一樣的圓形（顏色＋表情符號）＋心情名稱（例如「開心」）、訊息內容。點卡片外側或關閉按鈕關閉。
- 不顯示發送者、不顯示發送時間。
- 離開派對頁面時，停止 Firestore 監聽和動畫，節省流量與電量。
- 使用者不能自己刪除訊息。

#### 每日上限與清空（使用者新增）
- 每人每天最多傳 **10 則**，輸入區顯示「今天還可以傳 N 則」，用完時不能送出。上限寫在 `src/utils/party.js` 的 `DAILY_LIMIT` 和 `firestore.rules` 的 `dailyLimit()`，兩邊要一起改。
- 每天**台灣時間凌晨 12:00** 全部清空：畫面立刻清掉、次數重新計算。
- 免費方案沒有定時程式，所以舊訊息由換日後進入（或停留在）派對頁面的人自動刪除；規則只允許刪除今天以前的訊息。

#### 送出流程
1. 用 `doc(collection(db, 'messages'))` 先產生訊息 ID。
2. 用 `writeBatch` 一次寫入：
   - `messages/{id}`：`{ text, mood, createdAt: serverTimestamp() }`（**不存任何使用者資訊**）
   - `users/{uid}`：`partyDay` 設為今天凌晨；`myMessageIds` 今天已發過時用 `arrayUnion(id)` 加入，否則重設為 `[id]`
3. 清空輸入框，保留所選心情。

---

## 10. Firestore 資料結構與安全規則

### 資料結構
```
users/{uid}
  displayName: string         # 1~20 字
  favPhrases: string[]
  favExamples: string[]
  favQuestions: string[]
  partyDay: timestamp         # myMessageIds 屬於哪一天（台灣時間凌晨 12:00）
  myMessageIds: string[]      # 自己當天發過的訊息 ID，只有本人讀得到
  createdAt: timestamp

messages/{messageId}
  text: string                # 1~100 字
  mood: 'happy'|'calm'|'sad'|'angry'|'nervous'|'normal'
  createdAt: timestamp
```

### 安全規則（`firestore.rules`）
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // 台灣時間（UTC+8）今天凌晨 12:00
    function todayStart() {
      return (request.time + duration.value(8, 'h')).date() - duration.value(8, 'h');
    }

    // 每人每天最多幾則訊息，要和 src/utils/party.js 的 DAILY_LIMIT 一致
    function dailyLimit() {
      return 10;
    }

    match /users/{uid} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow create: if request.auth != null && request.auth.uid == uid
        && partyRecordOk({});
      allow update: if request.auth != null && request.auth.uid == uid
        && partyRecordOk(resource.data);
      allow delete: if false;

      // 今天的發言紀錄只能一次加一則，不能自己刪減或重設，這樣次數限制才有效
      function partyRecordOk(before) {
        let after = request.resource.data;
        let oldIds = before.get('myMessageIds', []);
        let newIds = after.get('myMessageIds', []);
        let oldDay = before.get('partyDay', null);
        let newDay = after.get('partyDay', null);
        return (newIds == oldIds && newDay == oldDay)
          || (newDay == todayStart()
            && newIds.size() <= dailyLimit()
            && (oldDay == newDay
              ? newIds.size() == oldIds.size() + 1 && newIds.hasAll(oldIds)
              : newIds.size() == 1));
      }
    }

    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.keys().hasOnly(['text', 'mood', 'createdAt'])
        && request.resource.data.text is string
        && request.resource.data.text.size() >= 1
        && request.resource.data.text.size() <= 100
        && request.resource.data.mood in ['happy', 'calm', 'sad', 'angry', 'nervous', 'normal']
        && request.resource.data.createdAt == request.time
        && recordedToday();
      allow update: if false;
      // 只能刪除今天以前的訊息（每天凌晨清空用）
      allow delete: if request.auth != null && resource.data.createdAt < todayStart();

      // 訊息必須同時記在發送者自己今天的發言紀錄裡
      function recordedToday() {
        let me = getAfter(/databases/$(database)/documents/users/$(request.auth.uid)).data;
        return me.partyDay == todayStart() && messageId in me.myMessageIds;
      }
    }
  }
}
```
- 使用者在 Firebase Console → Firestore → 規則 貼上並發布。請告訴使用者怎麼做。
- 讀取訊息的查詢：`query(collection(db,'messages'), where('createdAt','>=',今天凌晨), orderBy('createdAt','desc'), limit(100))`。

### 免費額度注意
- Spark 方案每天約 5 萬次讀取、2 萬次寫入。一般班級使用遠遠用不完。
- 盡量避免不必要的讀取：
  - `users/{uid}` 只建立一個監聽。
  - 派對的監聽只在派對頁面開啟。
- 超過額度只會暫停到額度重置，不會扣款（因為沒有綁付款方式）。

---

## 11. 部署（GitHub Pages）

- `vite.config.js`：`base: '/final-flashcards/'`。
- `.github/workflows/deploy.yml`：push 到 `main` 時執行
  - `actions/checkout` → `actions/setup-node`（Node LTS）→ `npm ci` → `npm run build`
  - `actions/configure-pages` → `actions/upload-pages-artifact`（上傳 `dist`）→ `actions/deploy-pages`
- 使用者需要到 GitHub repo → Settings → Pages → Source 選 **GitHub Actions**。
- Firebase Console → Authentication → 設定 → **授權網域**，要加入 `<GitHub 帳號>.github.io`，否則正式網址無法登入。
- 正式網址：`https://<GitHub 帳號>.github.io/final-flashcards/`

---

## 12. 製作階段

每個階段結束都要：
1. 說明完成了什麼。
2. 告訴使用者用 `npm run dev` 開啟後要檢查哪些地方（具體列出要點的按鈕和預期結果）。
3. 使用者確認後 commit，再進入下一階段。

### 階段 1：專案骨架與部署
- 建立 Vite + React 專案、安裝 `react-router-dom`。
- 底部導覽列、頂部列、三個空白頁面、深色模式（齒輪裡先只有外觀設定）。
- 設定 `base` 和 GitHub Actions，先部署一次，確認正式網址打得開。

### 階段 2：閱覽模式（A1～A5）
- 讀取 `phrases.json`、`readings.json`。
- 收藏先用 `localStorage` 實作，但**包在 `FavoritesContext` 裡**，對外只提供 `isFav(type,id)`、`toggleFav(type,id)`、`setManyFav(type,ids,on)` 等函式，階段 4 換成 Firestore 時頁面程式碼不用改。

### 階段 3：測驗模式（B1～B6）
- 含總題數分配函式與單元測試。
- 片語卡翻頁動畫、閱讀卡選項打亂、結果頁、錯題複習迴圈。

### 階段 4：Firebase 登入與收藏同步
- 引導使用者建立 Firebase 專案（逐步說明）：
  - 新增網頁應用程式
  - 啟用 Google 登入
  - 建立 Firestore，地區 `asia-east1`
  - 加授權網域
  - 貼上安全規則
- 登入頁、App 內建瀏覽器偵測、設定名稱頁、齒輪選單（修改名稱、登出）、未登入導向登入頁。
- `FavoritesContext` 改成 Firestore 版本。

### 階段 5：匿名派對（C3）
- 心情選擇、送出、即時小球、點球看內容、自己的球外框。

### 階段 6：最終檢查與發布
- 手機尺寸、深色模式、各種邊界情況檢查（見第 13 節）。
- 部署正式版，提醒使用者先找 2～3 位同學試用。

---

## 13. 驗收檢查清單

- [ ] 42 個片語、84 個例句、9 篇故事 36 題都顯示正確，片語依日期排序並依月份分組。
- [ ] 片語清單不顯示中文；收藏切換、下拉選單三種篩選都正確。
- [ ] 片語清單上的星星可以直接點來收藏，點星星不會進入詳情頁。
- [ ] 測驗中每張卡片右上角的星星正確顯示收藏狀態，點了可以收藏或取消，且不會翻面、選中選項或跳題。
- [ ] 詳情頁左右滑動只在目前清單範圍內切換；取消收藏時畫面不跳動。
- [ ] 故事頁「收藏全部／取消全部」正確切換；收藏模式下每張卡左上角有故事名稱。
- [ ] 換另一台裝置登入同一個 Google 帳號，收藏都在。
- [ ] 總題數 20 → 7／7／6；只考收藏且收藏不足時，分配與提示正確。
- [ ] 片語 → 例句 → 閱讀 的順序；例句卡左上角有所屬片語英文、沒有片語中文。
- [ ] 翻頁動畫順暢，換卡時不閃現背面。
- [ ] 閱讀選項每次順序不同；The Birds 第 4 題的選項 (D) 是「both his scepter and his girlfriend」；Samson 第 3 題顯示補充說明。
- [ ] 結果頁正確率只算第一輪；閱讀錯題顯示「故事名稱 × 錯 N 題」；點錯題能看內容。
- [ ] 錯題複習重複到全對為止；全對時沒有「錯題複習」按鈕。
- [ ] 在 LINE 裡開連結，會出現「用瀏覽器開啟」提示與複製網址按鈕。
- [ ] 派對：兩台裝置同時開，一台送出，另一台即時出現；自己的球有外框，別人的沒有。
- [ ] 每人每天只能傳 10 則；台灣時間凌晨 12:00 訊息清空、次數重算。
- [ ] 訊息超過 100 字無法送出；Firestore 規則擋掉多餘欄位與修改、刪除。
- [ ] 淺色、深色模式所有頁面都清楚可讀；手機 360px 寬度版面正常。
