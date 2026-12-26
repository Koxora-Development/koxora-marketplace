import assert from 'node:assert/strict';
import { linkSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkItems } from './check.mjs';

const palette = {
  version: 1, name: 'Frost', accent: '#a3BC91', surface: '#111111', brightness: 0, contrast: 100,
};
const pack = {
  version: 1, label: 'Deutsch (Österreich)', namespace: 'studio', locale: 'de-AT',
  direction: 'ltr', messages: { 'project.create': 'Neues Projekt' },
};

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

function fixture(t, officialCount = 1) {
  const root = mkdtempSync(join(tmpdir(), 'koxora-check-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  mkdirSync(join(root, 'official'));
  writeFileSync(join(root, 'official', 'catalog.json'), JSON.stringify({ items: Array(officialCount).fill({}) }));
  function add(slug, kind, locale, suffix, data) {
    const category = { project: 'templates', language: 'languages', appearance: 'themes' }[kind];
    const path = join(root, 'items', category, slug);
    mkdirSync(path, { recursive: true });
    const file = slug + suffix;
    const item = { title: 'Sample', description: 'Sample submission', license: 'MIT',
      author: 'Sample author', credits: '', studioVersion: '0.4.0', file, kind, locale };
    const metadata = (changes) => writeFileSync(join(path, 'item.json'), JSON.stringify({ ...item, ...changes }));
    const payload = (value) => writeFileSync(join(path, file), Buffer.isBuffer(value) ? value : JSON.stringify(value));
    metadata();
    payload(data);
    writeFileSync(join(path, 'LICENSE'), 'Sample license');
    return { path, metadata, payload };
  }
  return { root, add, check: () => checkItems(root) };
}

test('limits the combined official and community catalog to 192 items', (t) => {
  const { check, add } = fixture(t, 191);
  add('frost', 'appearance', 'und', '.json', palette);
  assert.equal(check(), 1);
  add('mint', 'appearance', 'und', '.json', palette);
  assert.throws(check, /192/);
  assert.throws(fixture(t, 193).check, /192/);
});

test('allows an empty repository and the same slug in all three categories', (t) => {
  const { root, check, add } = fixture(t, 189);
  assert.equal(check(), 0);
  mkdirSync(join(root, 'items'));
  assert.equal(check(), 0);
  add('harbor', 'appearance', 'und', '.json', palette);
  add('harbor', 'language', 'de-AT', '.json', pack);
  const project = add('harbor', 'project', 'en', '.koxora', Buffer.from('504b0304', 'hex'));
  assert.throws(check, /preview.png/);
  const file = join(project.path, 'preview.png');
  writeFileSync(file, Buffer.alloc(256 * 1024 + 1));
  assert.throws(check, /bytes/);
  writeFileSync(file, 'invalid');
  assert.throws(check, /PNG/);
  for (const [offset, size] of [[16, 1601], [20, 801]]) {
    const oversized = Buffer.from(png);
    oversized.writeUInt32BE(size, offset);
    writeFileSync(file, oversized);
    assert.throws(check, /dimensions/);
  }
  writeFileSync(file, png);
  assert.equal(check(), 3);
  project.payload(Buffer.alloc(4 * 1024 * 1024 + 1));
  assert.throws(check, /bytes/);
  project.payload(Buffer.from('not a zip'));
  assert.throws(check, /ZIP/);
});

test('reserves the item slug for JSON payloads but accepts item.koxora', (t) => {
  const { check, add } = fixture(t);
  const project = add('item', 'project', 'en', '.koxora', Buffer.from('504b0304', 'hex'));
  writeFileSync(join(project.path, 'preview.png'), png);
  assert.equal(check(), 1);
  for (const [kind, locale, data] of [['appearance', 'und', palette], ['language', 'de-AT', pack]]) {
    const submission = fixture(t);
    submission.add('item', kind, locale, '.json', data);
    assert.throws(submission.check, /item\.json is reserved for metadata/);
  }
});

test('rejects redundant suffixes even if the metadata matches the payload', (t) => {
  for (const [kind, locale, suffix, data] of [
    ['project', 'en', '.template.koxora', Buffer.from('504b0304', 'hex')],
    ['appearance', 'und', '.appearance.json', palette],
    ['language', 'de-AT', '.language.json', pack],
  ]) {
    const { add, check } = fixture(t);
    const { path } = add('harbor', kind, locale, suffix, data);
    if (kind === 'project') writeFileSync(join(path, 'preview.png'), png);
    assert.throws(check, /Expected payload harbor\.(koxora|json)\./);
  }
});

test('rejects flat paths, unknown categories, invalid slugs and misplaced items', (t) => {
  const { root, check, add } = fixture(t);
  const { path } = add('harbor', 'appearance', 'und', '.json', palette);
  const items = join(root, 'items');
  for (const invalid of ['harbor', 'themes/Harbor', 'themes/harbor_1']) {
    const target = join(items, invalid);
    renameSync(path, target);
    assert.throws(check, /directory name/);
    renameSync(target, path);
  }
  renameSync(join(items, 'themes'), join(items, 'plugins'));
  assert.throws(check, /category/);
  renameSync(join(items, 'plugins'), join(items, 'templates'));
  assert.throws(check, /Expected item kind project/);
});

test('rejects invalid metadata, paths, palette fields and extra files', (t) => {
  const { check, add } = fixture(t);
  const { path, metadata, payload } = add('frost', 'appearance', 'und', '.json', palette);
  for (const changes of [{ verified: true }, { official: true }, { badge: 'official' },
    { publisher: 'koxora' }, { author: 'Koxora' }, { file: '../other' },
    { kind: 'constructor' }, { locale: 'de' }, { credits: null }, { title: '' }]) {
    metadata(changes);
    assert.throws(check);
  }
  metadata();
  for (const changes of [{ version: 2 }, { name: '' }, { accent: '#123' }, { surface: null },
    { brightness: 1.5 }, { contrast: 101 }, { extra: true }]) {
    payload({ ...palette, ...changes });
    assert.throws(check);
  }
  payload(Buffer.alloc(2049));
  assert.throws(check, /bytes/);
  writeFileSync(join(path, 'extra.txt'), '');
  assert.throws(check, /only/);
});

test('rejects malformed or built-in language packs', (t) => {
  const { check, add, root } = fixture(t);
  const tags = ['en-GB', 'de-CH', 'fr-CA', 'vmf-DE', 'bar-DE', 'de-XP'];
  writeFileSync(join(root, 'official', 'catalog.json'),
    JSON.stringify({ items: tags.map((locale) => ({ kind: 'language', locale })) }));
  const { metadata, payload } = add('austrian', 'language', 'de-AT', '.json', pack);
  payload({ ...pack, messages: { 'nav.preferences': 'Einstellungen' } });
  assert.throws(check, /project.create/);
  for (const messages of [{ 'nav.preferences': '<b>Text</b>' }, { 'nav.preferences': '{broken' },
    { 'nav.preferences': '{extra}' }, { constructor: 'Text' }]) {
    payload({ ...pack, messages: { ...pack.messages, ...messages } });
    assert.throws(check);
  }
  payload(Buffer.alloc(192 * 1024 + 1));
  assert.throws(check, /bytes/);
  payload(pack);
  metadata({ locale: 'de-at' });
  assert.throws(check, /canonical/);
  metadata({ locale: 'fr-CA' });
  assert.throws(check, /matching/);
  metadata({ locale: 'pt-BR' });
  payload({ ...pack, locale: 'pt-BR' });
  assert.throws(check, /already includes/);
  for (const locale of tags) {
    metadata({ locale });
    payload({ ...pack, locale });
    assert.throws(check, /already uses/);
  }
  metadata();
  payload(pack);
  add('duplicate', 'language', 'de-AT', '.json', pack);
  assert.throws(check, /already uses/);
});

test('the official dialects keep their own names, previews and download identities', () => {
  const root = new URL('../official/', import.meta.url);
  const feed = JSON.parse(readFileSync(new URL('catalog.json', root), 'utf8'));
  const packs = feed.items.filter((item) => item.kind === 'language');
  for (const [locale, label] of [
    ['vmf-DE', 'Fränkisch (Ostfränkisch)'], ['bar-DE', 'Bairisch'], ['de-XP', 'Deutsch (Piratisch)'],
  ]) {
    const item = packs.find((entry) => entry.locale === locale);
    assert.equal(item?.label, label);
    assert.equal(item.id, locale.toLowerCase());
    assert.equal(item.file, 'studio-0.4.0-' + locale + '-2.json');
    const pack = JSON.parse(readFileSync(new URL('files/' + item.file, root), 'utf8'));
    assert.equal(pack.label, label);
    assert.equal(pack.messages['project.create'], item.preview);
    assert.equal(item.count, 1375);
  }
  for (const locale of ['en-GB', 'de-CH', 'fr-CA']) {
    const item = packs.find((entry) => entry.locale === locale);
    assert.equal(item?.id, locale.toLowerCase());
    assert(!Object.hasOwn(item, 'label'));
  }
});

test('does not follow linked files or directories', (t) => {
  const { root, check, add } = fixture(t);
  const { path } = add('frost', 'appearance', 'und', '.json', palette);
  linkSync(join(path, 'LICENSE'), join(root, 'copy'));
  assert.throws(check, /regular file/);
  rmSync(join(root, 'copy'));
  symlinkSync(path, join(root, 'items', 'themes', 'alias'), 'junction');
  assert.throws(check, /directory without links/);
  rmSync(join(root, 'items', 'themes', 'alias'));
  symlinkSync(join(root, 'items', 'themes'), join(root, 'items', 'templates'), 'junction');
  assert.throws(check, /directory without links/);
});

test('allows unlinked guides only at the items and category levels and excludes them from the count', (t) => {
  const { root, check, add } = fixture(t, 191);
  const items = join(root, 'items');
  for (const category of ['', 'templates', 'languages', 'themes']) {
    mkdirSync(join(items, category), { recursive: true });
    writeFileSync(join(items, category, 'README.md'), '# Community items');
  }
  assert.equal(check(), 0);
  const { path } = add('harbor', 'appearance', 'und', '.json', palette);
  assert.equal(check(), 1);
  writeFileSync(join(path, 'README.md'), 'unexpected');
  assert.throws(check, /only/);
  rmSync(join(path, 'README.md'));
  linkSync(join(items, 'themes', 'README.md'), join(root, 'copy'));
  assert.throws(check, /regular README/);
  rmSync(join(root, 'copy'));
  writeFileSync(join(items, 'other.md'), 'unexpected');
  assert.throws(check);
  const other = fixture(t);
  mkdirSync(join(other.root, 'items', 'README.md'), { recursive: true });
  assert.throws(other.check, /regular/);
});

test('rejects duplicate keys and non-integer tokens before sync, including nested and escaped names', (t) => {
  const { add, check } = fixture(t);
  const valid = { ...palette, name: 'Frost "2.0" {1E2}', radius: 2,
    light: { ink: '#123456' }, dark: { ink: '#abcdef' } };
  const entry = add('frost', 'appearance', 'und', '.json', valid);
  entry.metadata({ studioVersion: '0.4.1' });
  assert.equal(check(), 1);
  const raw = JSON.stringify(valid);
  for (const token of ['2.0', '2e0', '2E+0', '2.0000000000000001']) {
    entry.payload(Buffer.from(raw.replace('"radius":2', '"radius":' + token)));
    assert.throws(check, /JSON integers/);
  }
  for (const duplicate of [
    raw.replace('"radius":2', '"radius":0, "radius":2'),
    raw.replace('"ink":', '"ink":"#ffffff", "\\u0069nk" :'),
  ]) {
    entry.payload(Buffer.from(duplicate));
    assert.throws(check, /duplicate JSON key/);
  }
  entry.payload(Buffer.from(raw));
  assert.equal(check(), 1);
});

test('accepts versioned overrides for themes only and rejects unsupported CSS or out-of-range values', (t) => {
  const { add, check } = fixture(t);
  const extended = { ...palette, dark: { canvas: '#141823', accent: '#a080ff' },
    light: { panel: '#eeeef2', grid: '#7766aa' }, radius: 0 };
  const entry = add('frost', 'appearance', 'und', '.json', extended);
  assert.throws(check, /0.4.1/);
  entry.metadata({ studioVersion: '0.4.1' });
  assert.equal(check(), 1);
  for (const invalid of [{ radius: 13 }, { radius: -1 }, { radius: true }, { radius: 2.5 },
    { light: null }, { dark: [] }, { dark: {} }, { light: { font: '#55aa99' } },
    { light: { accent: 'url(https://example.org)' } }, { dark: { ink: '#123' } }]) {
    entry.payload({ ...extended, ...invalid });
    assert.throws(check);
  }
  entry.payload({ ...extended, radius: 12 });
  assert.equal(check(), 1);
  add('austrian', 'language', 'de-AT', '.json', pack).metadata({ studioVersion: '0.4.1' });
  assert.throws(check, /studioVersion/);
});

test('editor colors are optional, mode-specific and limited to six-digit hex values', (t) => {
  const { add, check } = fixture(t);
  const entry = add('frost', 'appearance', 'und', '.json', { ...palette, dark: { editorCaret: '#bCE1ff' } });
  assert.throws(check, /0.4.1/);
  entry.metadata({ studioVersion: '0.4.1' });
  assert.equal(check(), 1);
  for (const invalid of [{ editorText: '#123456' }, { light: { editorCursor: '#123456' } },
    { dark: { editorComment: '#123' } }, { dark: { editorBackground: 'url(test)' } },
    { light: { editorSymbol: '#ffeeddcc' } }, { dark: { editorKeyword: null } }]) {
    entry.payload({ ...palette, ...invalid });
    assert.throws(check);
  }
});

test('official extended themes keep editor text, syntax and the caret legible in both modes', () => {
  function luminance(hex) {
    const [r, g, b] = hex.slice(1).match(/../g).map((pair) => {
      const channel = Number.parseInt(pair, 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  for (const theme of ['fjord', 'sakura', 'dune']) {
    const url = new URL('../official/files/' + theme + '-2.appearance.json', import.meta.url);
    const appearance = JSON.parse(readFileSync(url, 'utf8'));
    for (const mode of ['light', 'dark']) {
      const colors = appearance[mode];
      const background = luminance(colors.editorBackground);
      for (const key of ['editorText', 'editorKeyword', 'editorSymbol', 'editorComment', 'editorCaret']) {
        const foreground = luminance(colors[key]);
        const ratio = (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05);
        assert(ratio >= 4.5, theme + ' ' + mode + ' ' + key + ' contrast is ' + ratio);
      }
    }
  }
});

test('keeps 181/192 legacy entries while extra releases reach 193 and 194', (t) => {
  const { check, add } = fixture(t, 181);
  const changes = 'Improved readability on dim displays';
  for (let n = 1; n <= 13; n++) {
    const theme = add('frost-' + n, 'appearance', 'und', '.json', palette);
    if (n > 11) theme.metadata({ revision: 1, changes });
    assert.equal(check(), n);
  }
  const next = add('next', 'appearance', 'und', '.json', { ...palette, radius: 5 });
  next.metadata({ revision: 999999, studioVersion: '0.5.0', changes });
  assert.equal(check(), 14);
  for (const patch of [
    { revision: 0 }, { revision: 1.5 }, { revision: 1000000 }, { revision: '1' },
    { revision: undefined }, { changes: undefined }, { changes: 'a'.repeat(241) },
    { changes: 'https://example.org' }, { changes: 'a\u202eb' },
    { license: 'a'.repeat(101) }, { credits: 'c'.repeat(241) }, { publisher: 'koxora' },
    { studioVersion: '0.6.0' },
  ]) {
    next.metadata({ revision: 1, studioVersion: '0.5.0', changes, ...patch });
    assert.throws(check);
  }
});

test('bounds community publishers independently of the legacy row count', (t) => {
  const { check, add } = fixture(t, 192);
  const addOne = n => add('item-' + n, 'appearance', 'und', '.json', palette)
    .metadata({ revision: 1, changes: 'Original palette' });
  for (let n = 1; n <= 79; n++) addOne(n);
  assert.equal(check(), 79);
  addOne(80);
  assert.throws(check, /79/);
});

test('validates staged identities and assets outside the synchronized trees', async (t) => {
  const { verify } = await import('./check-extension.mjs');
  verify(); // Include real submissions as well as the isolated negative fixtures below.
  const { cpSync } = await import('node:fs');
  const root = mkdtempSync(join(tmpdir(), 'koxora-extension-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  for (const dir of ['official', 'staging']) cpSync(new URL('../' + dir, import.meta.url), join(root, dir), { recursive: true });
  const rows = verify(root);
  assert.equal(rows.filter(row => row.kind === 'project' && row.id === 'media-lab').length, 13);
  assert(rows.some(row => row.kind === 'appearance' && row.id === 'media-lab'));
  const path = join(root, 'staging/official');
  const set = items => writeFileSync(join(path, 'extension.json'), JSON.stringify({ schema: 2, items }));
  for (const patch of [{ publisher: 'fake' }, { release: { ...rows[0].release, revision: 0 } },
    { file: '../a.template.koxora' }, { sha256: '0'.repeat(64) }]) {
    set([{ ...rows[0], ...patch }, ...rows.slice(1)]);
    assert.throws(() => verify(root));
  }
  set([...rows, rows[0]]);
  assert.throws(() => verify(root), /Duplicate/);
  set(rows.map(row => row.kind === 'language' ? { ...row, file: 'studio-0.5.json' } : row));
  assert.throws(() => verify(root));
  set(rows);
  const extra = join(path, 'extra.json');
  writeFileSync(extra, '{}');
  assert.throws(() => verify(root));
  renameSync(extra, join(root, 'extra.json'));
  const packRow = rows.find(row => row.kind === 'language');
  const folder = join(root, 'items/languages/other');
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'other.json'), readFileSync(join(path, 'files', packRow.file)));
  writeFileSync(join(folder, 'LICENSE'), 'Example');
  writeFileSync(join(folder, 'item.json'), JSON.stringify({ title: 'Regional', description: 'Sample',
    license: 'MIT', author: 'Example', credits: '', studioVersion: '0.4.0',
    file: 'other.json', kind: 'language', locale: packRow.locale }));
  assert.throws(() => verify(root), /already uses/);
  renameSync(folder, join(root, 'other'));
  writeFileSync(join(path, 'files', rows[0].preview.file), 'changed');
  assert.throws(() => verify(root));
});
