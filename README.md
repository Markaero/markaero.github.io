# Mark 的筆記

[markaero.github.io](https://markaero.github.io/) · [RSS](https://markaero.github.io/rss.xml)

用 Astro 建置的繁體中文部落格。文章依日期排列，支援全文搜尋與深色模式。站名、作者和網站說明在 `src/site.ts`。

## 寫文章

把已確認可公開的 Markdown 存到 `src/content/posts/`。檔名使用小寫英文、數字與連字號，並以 `.md` 結尾。檔名會成為文章網址的一部分。

檔案開頭用兩行 `---` 包住 YAML 欄位。必填 `title` 與 `date`（YYYY-MM-DD），`description` 可省略。設定 `published: true` 才會出現在首頁、文章頁、搜尋和 RSS。日期只用於排序，不支援排程發布。

**這是公開儲存庫。** 即使設定 `published: false`，提交到 GitHub 的檔案和歷史版本仍可被讀取。請將私人筆記放在專案外，或留在 Git 忽略的 `drafts/`。不要將私人檔案放進 `public/`，該資料夾的內容會直接上線。

## 在本機預覽和匯入

使用 Node.js 24，在專案目錄執行 `npm ci`，再執行 `npm run dev` 開啟本機預覽。

若用 Heptabase，先匯出單篇 Markdown 到專案外，在專案目錄執行 `npm run import -- "../匯出/筆記.md" my-note`。工具只會建立本機草稿 `drafts/my-note.md`，不會上傳原檔、複製附件或轉換內部連結。原有的 YAML 會移除。

逐一確認內文、私人連結、HTML 註解和圖片後，把願意公開的檔案複製到文章資料夾再發布。已發布文章的原文會用於全文搜尋。

## 建置與部署

- `npm test` 測試匯入工具。
- `npm run build` 產生正式版本至 `dist/`，`npm run preview` 可在本機檢查結果。
- 推送到 `main` 後，[GitHub Actions](https://github.com/Markaero/markaero.github.io/actions) 會重新建置並發布至 GitHub Pages。
