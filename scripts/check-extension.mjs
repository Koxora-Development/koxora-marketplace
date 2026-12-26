// Review staging independently of the automatically synchronized trees.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkItems, checkAppearance, checkLanguage, checkPreview, plain, readJSON } from './check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
function read(path, limit) {
  const stat = lstatSync(path);
  assert(stat.isFile() && stat.nlink === 1 && stat.size > 0 && stat.size <= limit);
  return readFileSync(path);
}
function exact(row, fields) {
  assert.deepEqual(Object.keys(row).sort(), fields.split(' ').sort());
}
const key = row => [row.kind, row.publisher, row.id, row.locale || 'und'].join('/');

export function verify(base = root) {
  const path = join(base, 'staging', 'official');
  const files = join(path, 'files');
  for (const dir of [join(base, 'staging'), path, files]) assert(lstatSync(dir).isDirectory());
  assert.deepEqual(readdirSync(path).sort(), ['extension.json', 'files']);
  const current = readJSON(read(join(base, 'official/catalog.json'), 96 * 1024));
  const names = new Set(readdirSync(join(base, 'official/files')));
  for (const feed of ['studio-0.4.json', 'studio-0.5.json', 'gallery.json']) names.add(feed);
  const seen = new Set(current.items.map(key));
  const tags = new Set(current.items.filter(row => row.kind === 'language').map(row => row.locale));
  const extension = readJSON(read(join(path, 'extension.json'), 512 * 1024));
  exact(extension, 'schema items');
  assert.equal(extension.schema, 2);
  assert(Array.isArray(extension.items) && extension.items.length &&
    current.items.length + extension.items.length <= 384);
  const added = new Set();
  const languages = readJSON(read(join(base, 'official/languages.json'), 16 * 1024));
  const reference = readJSON(read(join(base, 'official/files/studio-0.4.0-en-GB-2.json'), 192 * 1024));
  const baseKeys = Object.keys(reference.messages).sort();
  function asset(row, suffix, max) {
    const file = row.file;
    assert(typeof file === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,95}$/.test(file) &&
      file.endsWith(suffix) && !file.includes('..') && !names.has(file) && !added.has(file));
    added.add(file);
    const bytes = read(join(files, file), max);
    assert.equal(bytes.length, row.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256, 'Changed asset ' + file);
    return bytes;
  }
  for (const row of extension.items) {
    const { id, kind, publisher, locale, release } = row;
    assert.equal(publisher, 'koxora');
    assert(typeof id === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(id));
    assert(!seen.has(key(row)), 'Duplicate identity');
    seen.add(key(row));
    exact(release, 'revision minimumStudio changes license credits');
    assert(Number.isSafeInteger(release.revision) && release.revision > 0 && release.revision <= 999999);
    assert(['0.4.0', '0.4.1', '0.5.0'].includes(release.minimumStudio));
    assert(plain(release.changes, 240) && plain(release.license, 100) &&
      (release.credits === '' || plain(release.credits, 240)));
    const fields = 'id kind publisher release preview file bytes sha256';
    if (kind === 'project') {
      exact(row, fields + ' locale title');
      assert(languages.locales.includes(locale) && plain(row.title, 100));
      assert.equal(asset(row, '.template.koxora', 4 * 1024 * 1024).subarray(0, 4).toString('hex'), '504b0304');
      exact(row.preview, 'file bytes sha256');
      asset(row.preview, '.png', 256 * 1024);
      checkPreview(files, row.preview.file);
    } else if (kind === 'appearance') {
      exact(row, fields);
      const palette = readJSON(asset(row, '.appearance.json', 2048));
      checkAppearance(palette);
      assert.deepEqual(palette, row.preview);
    } else {
      assert.equal(kind, 'language');
      exact(row, fields + ' locale label count');
      const raw = asset(row, '.json', 192 * 1024);
      const pack = readJSON(raw);
      checkLanguage(pack, locale, tags);
      assert.deepEqual(Object.keys(pack.messages).sort(), baseKeys);
      assert.equal(id, locale.toLowerCase());
      assert.equal(pack.label, row.label);
      assert.equal(row.count, baseKeys.length);
      assert.equal(row.preview, pack.messages['project.create']);
      assert.deepEqual(Object.keys(pack), ['version', 'namespace', 'locale', 'label', 'direction', 'messages']);
      assert.equal(raw.toString(), JSON.stringify(pack, null, 2) + '\n');
    }
  }
  assert.deepEqual(added, new Set(readdirSync(files)));
  checkItems(base, extension.items);
  return extension.items;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Checked ' + verify().length + ' staged offers outside the published collection.');
}
