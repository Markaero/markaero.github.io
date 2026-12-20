import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

const drafts = join(import.meta.dirname, '..', 'drafts');

function toDraft(markdown, filename) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const first = lines.findIndex(line => line.trim());
  if (lines[first]?.trim() === '---') {
    const end = lines.findIndex((line, i) => i > first && /^(?:---|\.\.\.)\s*$/.test(line));
    if (end < 0) throw new Error('找不到 YAML 結尾，請先檢查筆記開頭的分隔線。');
    lines.splice(0, end + 1);
  }
  if (!lines.some(line => line.trim())) throw new Error('筆記內容是空的。');

  // Ignore headings in fenced examples. Move only a leading H1 into the layout.
  let title = basename(filename, extname(filename));
  let fence;
  for (const [i, line] of lines.entries()) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/u)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = null;
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    const heading = line.match(/^ {0,3}#[ \t]+(.+?)\s*$/u);
    if (heading) {
      title = heading[1].replace(/[ \t]+#+$/, '').trim() || title;
      if (i === lines.findIndex(s => s.trim())) lines.splice(0, i + 1);
      break;
    }
  }
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
  return [
    '---', 'title: ' + JSON.stringify(title), 'date: "' + date + '"',
    'description: ""', 'published: false', '---', '',
    lines.join('\n').replace(/^\n+/, '')
  ].join('\n');
}

async function main([file, slug, ...extra]) {
  if (!file || !/\.(md|markdown)$/i.test(file) || !slug || extra.length) {
    throw new Error('用法：npm run import -- "筆記路徑.md" my-slug');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('網址代稱只允許小寫英文字母、數字及中間的單一連字號。');
  }
  if (!(await lstat(file)).isFile()) throw new Error('請選擇單一 Markdown 檔案。');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
  if (text.includes('\0')) throw new Error('請使用 UTF-8 純文字檔。');
  const draft = toDraft(text, file);
  await mkdir(drafts, { recursive: true, mode: 0o700 });
  if (!(await lstat(drafts)).isDirectory()) throw new Error('drafts 必須是實體目錄。');
  await writeFile(join(drafts, slug + '.md'), draft, { flag: 'wx', mode: 0o600 });
  console.log(`已建立本機草稿 drafts/${slug}.md，未上傳或發布。原筆記的 YAML 欄位不會保留。
請檢查標題、私人內容、連結、圖片、附件及區塊引用。附件不會自動複製。
確認全文可以公開後，才將檔案複製至 src/content/posts/ 並把 published 改成 true。
公開儲存庫中的檔案即使標為 published: false，提交後仍可被任何人讀取。`);
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.code === 'EEXIST' ? '檔案已存在，請改用其他名稱。' : error.message);
  process.exitCode = 1;
});
