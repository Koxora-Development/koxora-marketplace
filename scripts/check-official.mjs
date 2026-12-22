import assert from 'node:assert/strict';
import { checkAppearance, checkLanguage, readJSON as parse } from './check.mjs';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../official', import.meta.url));
const files = join(root, 'files');
assert(lstatSync(root).isDirectory() && lstatSync(files).isDirectory(), 'Expected real official directories.');
const seen = new Set();

function read(path, limit) {
  const stat = lstatSync(path);
  assert(stat.isFile() && stat.nlink === 1, 'Expected a regular file without links at ' + path);
  assert(stat.size > 0 && stat.size <= limit, 'Invalid file size at ' + path);
  return readFileSync(path);
}

function asset(row, name, limit) {
  assert.match(name, /^[A-Za-z0-9][A-Za-z0-9._-]{1,95}$/);
  assert.equal(row.file, name);
  assert(!seen.has(name), 'Duplicate file ' + name);
  seen.add(name);
  const data = read(join(files, name), limit);
  assert.equal(data.length, row.bytes, 'Incorrect byte count for ' + name);
  assert.equal(createHash('sha256').update(data).digest('hex'), row.sha256, 'Incorrect SHA-256 for ' + name);
  return data;
}

const catalog = parse(read(join(root, 'catalog.json'), 96 * 1024));
const projects = parse(read(join(root, 'projects.json'), 128 * 1024));
const languages = parse(read(join(root, 'languages.json'), 16 * 1024));
assert.equal(catalog.schema, 1);
assert.deepEqual(catalog.publishers, [{ id: 'koxora', name: 'Koxora', status: 'official' }]);
assert(Array.isArray(catalog.items) && catalog.items.length <= 192);
assert.equal(languages.version, '0.4.0');
assert.match(languages.source, /^[a-f0-9]{40}$/);
assert.deepEqual(languages.locales, 'cs de en es fr it nl pl pt-BR ro sv tr uk'.split(' '));

// The two starter networks are published directly in the Studio catalog.
const templates = new Map([
  ['office', { en: 'Office network', de: 'Büronetzwerk' }],
  ['servers', { en: 'Server network', de: 'Servernetzwerk' }],
]);
for (const { id, titles, descriptions } of projects) {
  assert(!templates.has(id), 'Duplicate template ' + id);
  assert(descriptions.en.trim() && descriptions.de.trim() && titles.en.trim() && titles.de.trim());
  templates.set(id, titles);
}
const expected = new Map();
for (const [id, titles] of templates) {
  for (const [locale, title] of Object.entries(titles)) {
    assert(languages.locales.includes(locale) && title.trim());
    expected.set(id + '-1-' + locale, title);
  }
}
const count = expected.size;
const packs = new Map(languages.entries.map(entry => [entry.language, entry]));
assert.equal(packs.size, languages.entries.length);
const languageTags = new Set();
const themes = new Set(['fjord', 'sakura', 'dune']);
let messageKeys;

for (const item of catalog.items) {
  const { id, kind, locale, preview } = item;
  assert.equal(item.publisher, 'koxora');
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  if (kind === 'project') {
    const key = id + '-1-' + locale;
    assert.equal(item.title, expected.get(key));
    assert(expected.delete(key), 'Unexpected project ' + key);
    // Verify file signatures without extracting archives or decoding images.
    const zip = asset(item, key + '.template.koxora', 4 * 1024 * 1024);
    assert.equal(zip.readUInt32LE(0), 0x04034b50);
    const png = asset(preview, key + '.png', 256 * 1024);
    assert.equal(png.subarray(0, 16).toString('hex'), '89504e470d0a1a0a0000000d49484452');
    assert.equal(png.readUInt32BE(16), 800);
    assert.equal(png.readUInt32BE(20), 400);
    assert.equal(png.subarray(-12).toString('hex'), '0000000049454e44ae426082');
  } else if (kind === 'language') {
    const file = 'studio-' + languages.version + '-' + locale + '-2.json';
    assert.equal(id, locale.toLowerCase());
    assert.deepEqual(packs.get(locale), { language: locale, file, count: item.count, preview });
    packs.delete(locale);
    const data = asset(item, file, 192 * 1024);
    const pack = parse(data);
    checkLanguage(pack, locale, languageTags);
    const { version, namespace, label, direction, messages } = pack;
    assert.equal(data.toString('utf8'), JSON.stringify({ version, namespace, locale, label, direction, messages }, null, 2) + '\n');
    if (Object.hasOwn(item, 'label')) assert.equal(item.label, label);
    assert.equal(pack.messages['project.create'], preview);
    const keys = Object.keys(pack.messages).sort();
    assert.equal(keys.length, item.count);
    assert(keys.length > 0 && keys.length <= 2048);
    messageKeys ??= keys;
    assert.deepEqual(keys, messageKeys, 'Inconsistent message keys for ' + locale);
    assert(Object.values(pack.messages).every(text => text.trim() && text.length <= 2048));
  } else {
    assert.equal(kind, 'appearance');
    assert(themes.delete(id), 'Unexpected theme ' + id);
    const theme = parse(asset(item, id + '-1.appearance.json', 2048));
    assert.deepEqual(theme, preview);
    checkAppearance(theme);
    if (item.enhanced) {
      const updated = parse(asset(item.enhanced, id + '-2.appearance.json', 2048));
      checkAppearance(updated, true);
      assert.deepEqual(item.enhanced.preview, updated);
      assert.deepEqual(Object.keys(item.enhanced).sort(), ['bytes', 'file', 'preview', 'sha256']);
      for (const [key, value] of Object.entries(theme)) assert.equal(updated[key], value);
    }
  }
}
assert.equal(expected.size + packs.size + themes.size, 0, 'Catalog entries are missing.');
assert.deepEqual(readdirSync(files).sort(), [...seen].sort(), 'Unexpected files in official/files.');
console.log(`Verified ${seen.size} official files, including ${count} localized files for ${templates.size} templates.`);
