import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function setup(t, content) {
  const root = mkdtempSync(join(tmpdir(), 'note-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  const script = join(root, 'scripts/import-note.mjs');
  copyFileSync(new URL('../scripts/import-note.mjs', import.meta.url), script);
  const note = join(root, '我的筆記.md');
  writeFileSync(note, content);
  const run = (slug = 'first-note') => spawnSync(process.execPath, [script, note, slug], { encoding: 'utf8' });
  const read = () => readFileSync(join(root, 'drafts/first-note.md'), 'utf8');
  return { root, note, run, read };
}

test('remove source YAML, quote the title, preserve Markdown and reject overwrites', t => {
  const md = '\uFEFF---\r\nprivate: secret\r\npublished: true\r\n---\r\n# 一行 "標題": 測試\r\n\r\n內文  \r\n![照片](img.jpg)\r\n';
  const { run, read, note, root } = setup(t, md);
  assert.equal(run().status, 0);
  const draft = read();
  assert.equal(draft.split('\n')[1], 'title: ' + JSON.stringify('一行 "標題": 測試'));
  assert.match(draft, /date: "\d{4}-\d{2}-\d{2}"\ndescription: ""\npublished: false/);
  assert.doesNotMatch(draft, /secret|# 一行/);
  assert.ok(draft.endsWith('內文  \n![照片](img.jpg)\n'));
  assert.equal(readFileSync(note, 'utf8'), md);
  assert.equal(existsSync(join(root, 'src')), false);
  writeFileSync(note, '# 另一份筆記');
  assert.equal(run().status, 1);
  assert.equal(read(), draft);
});

test('use filename when the only H1 is inside a code fence', t => {
  const { run, read } = setup(t, '~~~sh\n# hello\n~~~');
  assert.equal(run().status, 0);
  assert.match(read(), /title: "我的筆記"/);
});

test('reject unsafe slugs, symlinks and unterminated metadata', t => {
  const { root, run, note } = setup(t, '# 標題');
  for (const input of ['../outside', 'sub/path', 'C:\\outside', '-hidden', 'a--b', 'a.md', '']) {
    assert.equal(run(input).status, 1);
  }
  writeFileSync(note, '---\nkey: secret\n# 私密');
  assert.equal(run().status, 1);
  assert.equal(existsSync(join(root, 'drafts')), false);
  writeFileSync(note, '內容');
  symlinkSync(root, join(root, 'drafts'), 'junction');
  assert.equal(run().status, 1);
  assert.equal(existsSync(join(root, 'first-note.md')), false);
});
