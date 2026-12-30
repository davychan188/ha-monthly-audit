# HA Monthly Audit

屋邨樹木缺陷離線記錄（日期、屋邨、號碼、Defect、Recommendation）。以列表形式顯示，每頁可選 10、50、70 或 100 棵，操作接近 Field Tree Schedule。資料只存在你部電話或 iPad 嘅瀏覽器，唔會上載到伺服器。可匯出同匯入 Excel。

## 點樣打開

建議用 HTTPS 網站（GitHub Pages）：

[https://davychan188.github.io/ha-monthly-audit/?v=15](https://davychan188.github.io/ha-monthly-audit/?v=15)

本地測試可喺呢個資料夾執行：

```bash
python3 -m http.server 8080
```

然後用 Chrome 或 Safari 打開 `http://本機或伺服器位址:8080/?v=15`。Service Worker 同「加入主畫面」喺 `file://` 唔會生效。

## 加入主畫面

第一次用網絡打開並等頁面載入完成之後，先做以下步驟。之後無網絡都可以繼續用（包括匯出 Excel）。

### Android（Chrome）

1. 用 **Chrome** 打開網站。
2. 撳右上角選單（⋮），揀 **加入主畫面** 或 **安裝應用程式**。
3. 之後由主畫面圖示打開即可。

### iPad / iPhone（Safari）

請用 **Safari** 打開（唔好用其他 App 內嵌瀏覽器）。iPad mini 直向或橫向都可以用列表，必要時可左右滑動欄位。

1. 用 **Safari** 打開網站。
2. 撳分享按鈕（方框加向上箭咀）。
3. 揀 **加入主畫面**。

若要用 Apple Pencil 喺欄位手寫，請喺「設定 > Apple Pencil」開啟 **Scribble（隨手寫）**。

畫面標題旁邊會顯示目前版本（例如「v15 改版」）。撳呢個標記可打開改版說明，睇每個版本改咗咩。如果主畫面開住嘅仍係舊版，請用帶 `?v=15` 嘅連結再開一次，或喺 Safari／Chrome 重新載入後再加入主畫面。

## 點樣用（列表）

畫面係一張表。工具列「每頁」可選 10、50、70 或 100 棵，選擇會記住。唔夠一頁會補空白行。撳「下一頁」可以再加一頁空白行。「最新頁」會直接跳到目前列表（包括搜尋或排序結果）的最後一頁，不會新增空白頁；每次打開仍然由第一頁開始。

欄位由左至右：

1. **#** 行號
2. **日期**：空白行唔會預先填日期，要自己揀。撳欄位會開系統日期選擇器（iOS Safari 同 Android Chrome 都可用）。已儲存記錄會保留原來嘅日期。
3. **屋邨**：撳欄位可用中文、英文或屋邨代碼搜尋（例如 Ching Ho、tin yiu、hoi tai、SWA，有冇寫 Estate／Court 都得）。名單有 76 個屋邨（包括晉昇工廠大廈），清單會同時顯示官方中文名、英文名同代碼。空白行唔會自動填上一個屋邨，要每行自己揀。記錄同匯出嘅「屋邨」欄仍然係中文官方名稱；Excel 另外有「屋邨英文」欄方便核對。
4. **號碼**：撳欄位會喺下面彈出九宮格數字鍵盤，再撳「清除／下一個／完成」。如果該行已揀屋邨，號碼開頭會跟屋邨代碼，例如新圍苑係 **SWA-T**；前綴掣會顯示 SWA-T／SWA-AT／SWA-TG。未揀屋邨時仍用 T／AT／TG。揀或改屋邨時：空白號碼變成 {代碼}-T；T12、AT3 會加上代碼；已有代碼嘅會換成新代碼並保留後面。⌫ 唔會刪走代碼前綴，「清空」會返去 {代碼}-T。舊記錄唔會喺載入時改號碼，要等下次改該行屋邨或號碼先跟代碼。匯入／匯出 Excel 會保留 SWA-T 呢類號碼。
5. **樹種**（可選）：欄位係文字格，可直接輸入或用 **Apple Pencil 手寫**（請喺設定開啟 Scribble／隨手寫）。輸入途中會顯示中文／學名建議（例如 細葉榕、Ficus）；對到名單會存中文常用名，名單冇嘅會照你寫嘅字存。亦可撳「清單」瀏覽全部樹種。唔會預先填；唔填都可以儲存同匯出。名單來自 Field Tree Schedule 嘅香港 TMO 清單（187 個學名）。
6. **Defect**：撳欄位打開快捷鍵九宮格式 3 欄方格（可多選），亦可以搜尋完整清單或輸入自訂內容。多項用逗號加空格（`, `）連接。
7. **Recommendation**：最後一欄。撳欄位打開方格清單，可同時勾選多項，選中內容會顯示喺格內。

屋邨同日期都唔會自動帶入下一行，要每行自己揀。

**排序**：撳欄位標題「日期」、「屋邨」、「號碼」或「樹種」可排序。第一次撳係由細到大（▲），再撳一次係由大到細（▼），第三次撳返原本次序；排序時上面亦會出現「原本次序」掣。排序會排晒所有頁嘅記錄，空白行留喺最底；號碼用自然排序（SWA-T2 排喺 SWA-T10 之前，並先按代碼分組）；冇日期嘅排後面。排序選擇會記住，但唔會改記錄本身。

若同一日期、同一屋邨、同一號碼已有另一行，會提示你。刪除一行或清除全部前會再確認。

### Defect 快捷鍵（依序）

1. dead branch
2. broken branch
3. hanger
4. leaning
5. BRRD
6. sparse foliage
7. dead tree
8. imbalanced crown
9. overgrown
10. Root plate movement
11. dead fronds

用字固定如上。清單以外嘅缺陷可以搜尋或手打。

### Recommendation 選項

Crown cleaning、Crown reduction、Crown thinning、Crown raising、Staking、Cabling、Cobra、Re-inspection within 6 months、Re-inspection within 3 months、Removal、Resis/tomo。

上方工具列可搜尋任何欄位，再匯出或匯入 Excel。撳「匯出 Excel」會下載 `.xlsx`，欄位包括：日期、屋邨、屋邨英文、號碼、樹種、Defect、Recommendation、Remarks、建立時間、更新時間。撳「匯入 Excel」可選 `.xlsx`（亦支援 `.xls`），會先顯示新增、更新同略過嘅摘要。預設「匯入（加入／更新）」會加入新記錄，並用同一日期＋屋邨＋號碼更新已有記錄；「取代全部記錄」要再確認，唔會默認清走現有資料。可匯入本 app 匯出嘅檔，亦接受常見英文欄位名（Date、Estate、Tree No.、Species 等）。Remarks／備註欄亦會一併匯入。TY／TNS 工作簿（有 TY、TNS 工作表）會用另一套規則：TY、TNS 只匯入 Source of Referral 係 AS 嘅行，TPC & Non-TPC 合併工作表匯入邨名、Tree No. 同 TPC／Non-TPC（寫入 Remarks）；同一屋邨＋號碼會合併，再匯入時亦用屋邨＋號碼更新。空行，以及冇號碼、Defect 同 Recommendation 嘅行會略過。樹種同日期都可以留空。「更多」提供 JSON 備份／還原（合併或全部取代）。舊備份入面如有已刪除嘅檢查人員欄位會被忽略，唔會再顯示。

## 離線同資料安全

- 第一次成功載入後，應用程式同 Excel 元件會缓存喺裝置，飛行模式都可以繼續填表同匯出。
- 記錄存在本機 IndexedDB，重新整理或關閉 App 都仲喺。舊版記錄仍然可以載入（當時未有嘅 Recommendation 會留空）。
- **清網站資料、刪 App、換機或還原裝置就會冇記錄。** 請定期匯出 Excel 或 JSON 備份。
- 加入主畫面之後，資料通常比只係開住瀏覽器分頁更穩陣。

## 備註

- 屋邨後綴係「邨」，名單來自來源檔，唔好同「邸」混淆。來源檔入面「天耀」兩項已按「天瑞(一)邨／天瑞(二)邨」正規化為 **天耀(一)邨**、**天耀(二)邨**。
- 應用程式唔鎖死月份，每行有自己嘅日期。

## 改版紀錄

標題旁邊嘅「v15 改版」可以打開應用程式入面嘅改版說明。呢個係 version 15 改版。

- **v1**：初版離線記錄（屋邨、日期、樹號碼、defect），可匯出 Excel，Android / iPad 可加入主畫面離線用。
- **v2**：改成列表，一頁 10 棵；欄位：日期、屋邨、號碼、Defect、Recommendation；號碼用九宮格；Defect 快捷鍵（dead branch, broken branch, hanger, leaning, BRRD, sparse foliage, dead tree, imbalanced crown, overgrown, Root plate movement, dead fronds）；Recommendation 選項。
- **v3**：日期不再預先填上；屋邨加上官方英文名，打中文或英文都可以搜尋到。
- **v4**：標題顯示版本號；刪走 lynn、davy、Felix 負責人標記同篩選。
- **v5**：選完號碼後唔會自動彈去 Defect；「完成」只收起九宮格，「下一個」去下一行號碼。
- **v6**：加入呢份版本改版說明。
- **v7**：加入可選樹種欄；可喺清單揀或搜尋中文／學名，名單冇嘅都可以手寫。
- **v8**：可以匯入 Excel：預設會加入新記錄，同一日期＋屋邨＋號碼會更新；取代全部要再確認。樹種欄可直接輸入，iPad 亦可用 Apple Pencil 手寫。
- **v9**：每頁棵數可選 10、50、70 或 100 棵，選擇會記住。
- **v10**：樹木號碼開頭跟屋邨代碼（例如新圍苑 SWA-T；AT／TG 變成 SWA-AT／SWA-TG）；加入晉昇工廠大廈，可用代碼搜尋屋邨；空白行唔再自動填上一個屋邨；撳欄位標題可按日期、屋邨、號碼、樹種排序。
- **v11**：揀選屋邨時，視窗頂部會顯示「上一個屋邨」快捷鍵，撳一下即可用於目前呢行（包括名單以外嘅屋邨），樹號碼會跟返該屋邨代碼；會記住呢個選擇，空白行唔會自動填入。
- **v15**：工具列加入「顯示：全部／TY／TNS」，可只顯示 TY 或只顯示 TNS 屋邨嘅記錄，選擇會記住。分類按 TY／TNS 工作簿 Estate 表：左邊係 TY，右邊係 TNS（天平邨屬 TNS）。晉昇工廠大廈、業旺邨唔喺 Estate 表，未分區，只會喺「全部」顯示。篩選只影響顯示，唔會刪除或更改記錄；搜尋、排序、分頁、「最新頁」同「匯出 Excel」都跟篩選後嘅列表，JSON 備份仍然包括全部記錄。
- **v14**：分頁工具列加入「最新頁」掣，撳一下跳到目前列表（包括搜尋或排序結果）嘅最後一頁，唔會新增空白頁。每次打開仍然由第一頁開始。
- **v13**：TY／TNS 匯入會帶埋日期：TY、TNS 工作表嘅 AS 行用 Date Received；「TY_TPC & Non-TPC1」、「TNS_TPC & Non-TPC」用 TPC/Non TPC 左邊側欄嘅日期，側欄有兩個日期就拆成兩行。Remarks 保留 TPC／Non-TPC，並加上 AS Reply 日期同 Approval date（#REF! 唔會寫入）。只有日期＋屋邨＋號碼都相同先合併；同一屋邨同一號碼但日期唔同會分開幾行。再匯入時，v12 匯入而日期空白嘅記錄會補上日期，唔會重複新增。
- **v12**：加入 Remarks 欄，可直接輸入，搜尋、匯出同匯入 Excel 都會包括。「匯入 Excel」可讀 TY／TNS 工作簿：TY、TNS 工作表只匯入 Source of Referral 係 AS 嘅屋邨同樹號碼；「TY_TPC & Non-TPC1」、「TNS_TPC & Non-TPC」工作表匯入邨名、Tree No.，並將 TPC／Non-TPC 寫入 Remarks。同一屋邨同一號碼會合併成一行，日期留空。
