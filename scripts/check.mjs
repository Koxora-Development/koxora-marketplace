import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Keep in sync with Studio 0.4.0's marketplace and language pack readers.
const repository = fileURLToPath(new URL('../', import.meta.url));
const categories = { templates: 'project', languages: 'language', themes: 'appearance' };
const formats = {
  project: ['.koxora', 4 * 1024 * 1024],
  language: ['.json', 192 * 1024],
  appearance: ['.json', 2048],
};
const builtIn = new Set('cs de en es fr it nl pl pt-BR ro sv tr uk'.split(' '));
const fields = ['title', 'description', 'author', 'license', 'credits', 'studioVersion', 'kind', 'locale', 'file'];
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function requireValid(condition, message) {
  if (!condition) throw new Error(message);
}

function readFile(directory, name, limit) {
  const path = join(directory, name);
  const stat = lstatSync(path, { throwIfNoEntry: false });
  requireValid(stat?.isFile() && stat.nlink === 1, name + ' must be a regular file without links.');
  requireValid(stat.size > 0 && stat.size <= limit, name + ' must contain 1–' + limit + ' bytes.');
  return readFileSync(path);
}

export function readJSON(data, name = 'Marketplace file') {
  let source, value;
  try {
    source = utf8.decode(data);
    value = JSON.parse(source);
  } catch {
    throw new Error(name + ' must contain valid UTF-8 JSON.');
  }
  // The sync builder rejects duplicate keys and distinguishes JSON integers
  // from floats. JSON.parse alone discards both distinctions. Scan only
  // after checking the grammar, skipping quoted text and escaped quotes.
  const objects = [];
  for (let at = 0; at < source.length; at++) {
    const token = source[at];
    if (token === '{') objects.push(new Set());
    else if (token === '}') objects.pop();
    else if (token === '"') {
      const start = at++;
      while (source[at] !== '"') {
        if (source[at] === '\\') at++;
        at++;
      }
      let next = at + 1;
      while (next < source.length && /\s/.test(source[next])) next++;
      if (source[next] === ':') {
        const key = JSON.parse(source.slice(start, at + 1));
        const keys = objects.at(-1);
        requireValid(!keys.has(key), name + ' contains a duplicate JSON key.');
        keys.add(key);
      }
    } else if (/[.eE]/.test(token) && /[0-9]/.test(source[at - 1])) {
      throw new Error(name + ' must use JSON integers without fractions or exponents.');
    }
  }
  return value;
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function exactFields(data, names) {
  return record(data) && Object.keys(data).length === names.length &&
    names.every((key) => Object.hasOwn(data, key));
}

export function plain(value, max, multiline = false) {
  return typeof value === 'string' && value.length <= max && !!value.trim() &&
    !/[\p{Cc}\p{Cs}\p{Bidi_Control}]/u.test(multiline ? value.replaceAll('\n', '') : value) &&
    (multiline || !/[\u2028\u2029]/.test(value)) &&
    !/<\/?[a-z][^>]*>|https?:\/\//i.test(value);
}

function validLocale(locale) {
  try {
    return locale.length <= 32 && /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(locale) &&
      new Intl.Locale(locale).baseName === locale;
  } catch {
    return false;
  }
}

export function checkAppearance(data, advanced = false) {
  const tokens = [
    'surface', 'panel', 'ink', 'muted', 'line', 'accent', 'primary', 'canvas', 'grid',
    'editorBackground', 'editorText', 'editorKeyword', 'editorSymbol', 'editorComment', 'editorCaret',
  ];
  const options = ['light', 'dark', 'radius'].filter((key) => record(data) && Object.hasOwn(data, key));
  requireValid(!options.length || advanced, 'Use studioVersion 0.4.1 for extended theme fields.');
  const color = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const percent = (value) => Number.isInteger(value) && value >= 0 && value <= 100;
  requireValid(exactFields(data, ['version', 'name', 'accent', 'surface', 'brightness', 'contrast', ...options]) &&
    data.version === 1 && plain(data.name, 40), 'Expected a version 1 palette with a name of 1–40 characters.');
  if (options.includes('radius')) {
    requireValid(Number.isInteger(data.radius) && data.radius >= 0 && data.radius <= 12, 'Expected a radius from 0 to 12.');
  }
  for (const mode of ['light', 'dark']) {
    if (!options.includes(mode)) continue;
    const overrides = data[mode];
    requireValid(record(overrides) && Object.keys(overrides).length > 0 &&
      Object.entries(overrides).every(([key, value]) => tokens.includes(key) && color(value)),
      'Use supported color names and #RRGGBB in ' + mode + '.');
  }
  requireValid(color(data.accent) && color(data.surface), 'Use #RRGGBB for accent and surface.');
  requireValid(percent(data.brightness) && percent(data.contrast), 'Brightness and contrast must be integers from 0 to 100.');
}

export function checkPreview(directory, name = "preview.png") {
  const png = readFile(directory, name, 256 * 1024);
  // Check the PNG signature, IHDR and IEND without decoding untrusted images.
  const header = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
  const end = Buffer.from('0000000049454e44ae426082', 'hex');
  requireValid(png.length >= 45 && png.subarray(0, header.length).equals(header) &&
    png.subarray(-end.length).equals(end), 'Expected a PNG preview.');
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  requireValid(width > 0 && width <= 1600 && height > 0 && height <= 800,
    'Preview dimensions must be between 1×1 and 1600×800 pixels.');
}

function languageReference() {
  const official = join(repository, 'official');
  const files = join(official, 'files');
  requireValid(lstatSync(official).isDirectory() && lstatSync(files).isDirectory(),
    'Expected the official language reference without links.');
  const name = 'studio-0.4.0-en-GB-2.json';
  return readJSON(readFile(files, name, formats.language[1]), name).messages;
}

function tokens(text) {
  return (text.match(/\{\w+\}/g) ?? []).sort().join(' ');
}

export function checkLanguage(data, locale, catalogLocales) {
  requireValid(validLocale(locale), 'Expected a canonical language tag.');
  requireValid(!builtIn.has(locale), 'Studio already includes this locale.');
  requireValid(exactFields(data, ['version', 'namespace', 'locale', 'label', 'direction', 'messages']) &&
    data.version === 1 && data.namespace === 'studio' && data.locale === locale &&
    plain(data.label, 60) && ['ltr', 'rtl'].includes(data.direction),
    'Expected a version 1 Studio language pack matching the item locale.');
  requireValid(!catalogLocales.has(locale), 'Another Marketplace pack already uses this locale.');
  catalogLocales.add(locale);
  requireValid(record(data.messages), 'Expected a messages object.');
  const messages = Object.entries(data.messages);
  requireValid(messages.length > 0 && messages.length <= 2048, 'Expected 1–2048 messages.');
  requireValid(plain(data.messages['project.create'], 100), 'Expected a project.create preview of 1–100 characters.');
  const base = languageReference();
  for (const [key, value] of messages) {
    requireValid(Object.hasOwn(base, key) && plain(value, 2048, true) &&
      !/[{}]/.test(value.replace(/\{\w+\}/g, '')) && tokens(value) === tokens(base[key]),
      'Invalid message key, text or placeholders.');
  }
  requireValid(Buffer.byteLength(JSON.stringify(data, null, 2) + '\n') <= formats.language[1],
    'Published language pack would exceed 192 KiB.');
}

function checkItem(directory, slug, expectedKind, catalogLocales) {
  // Derive the payload name from the category and folder, never from metadata.
  const [suffix, limit] = formats[expectedKind];
  const name = slug + suffix;
  requireValid(name !== 'item.json',
    'Choose a different folder name. The file item.json is reserved for metadata.');
  const names = readdirSync(directory);
  requireValid(names.includes('item.json') && names.includes('LICENSE'), 'Expected item.json and LICENSE.');
  const item = readJSON(readFile(directory, 'item.json', 16 * 1024), 'item.json');
  const versioned = record(item) && Object.hasOwn(item, 'revision');
  requireValid(exactFields(item, versioned ? [...fields, 'revision', 'changes'] : fields), 'Missing or unexpected item.json fields.');
  if (versioned) {
    requireValid(Number.isSafeInteger(item.revision) && item.revision >= 1 && item.revision <= 999999,
      'Expected an integer revision from 1 to 999999.');
    requireValid(plain(item.changes, 240) && plain(item.license, 100) &&
      (item.credits === '' || plain(item.credits, 240)), 'Invalid release notes, license or credits.');
  }
  for (const key of fields) {
    if (key === 'credits' && item[key] === '') continue;
    const max = key === 'author' ? 60 : key === 'title' ? 100 : Infinity;
    requireValid(plain(item[key], max), 'Invalid plain text in item.json field ' + key + '.');
  }
  requireValid(item.author.trim().normalize('NFKC').toLowerCase() !== 'koxora', 'Koxora is reserved.');
  requireValid(item.studioVersion === '0.4.0' || (versioned && item.studioVersion === '0.5.0') || (expectedKind === 'appearance' && item.studioVersion === '0.4.1'),
    'Expected studioVersion 0.4.0, 0.4.1 for an extended theme or 0.5.0 for a versioned item.');
  requireValid(item.kind === expectedKind, 'Expected item kind ' + expectedKind + ' in this category.');
  requireValid(item.kind === 'appearance' ? item.locale === 'und' : validLocale(item.locale),
    'Use und for appearances and a canonical Studio locale for projects and languages.');

  requireValid(item.file === name && names.includes(name), 'Expected payload ' + name + '.');
  if (item.kind === 'project') {
    requireValid(names.length === 4 && names.includes('preview.png'), 'Expected only one additional file, preview.png.');
    checkPreview(directory);
  } else {
    requireValid(names.length === 3, 'Expected only item.json, LICENSE and one payload.');
  }
  const license = readFile(directory, 'LICENSE', 128 * 1024);
  requireValid(!license.includes(0) && utf8.decode(license).trim(), 'Expected a non-empty UTF-8 license.');
  const data = readFile(directory, name, limit);
  if (item.kind === 'project') {
    // Reviewers must import the template in Studio. Do not unpack submissions.
    requireValid(data.subarray(0, 4).equals(Buffer.from('504b0304', 'hex')), 'Missing ZIP signature.');
  } else if (item.kind === 'appearance') {
    checkAppearance(readJSON(data, name), item.studioVersion !== '0.4.0');
  } else {
    checkLanguage(readJSON(data, name), item.locale, catalogLocales);
  }
  return versioned;
}

function folders(directory, validName) {
  return readdirSync(directory).filter((name) => {
    if (name === 'README.md') {
      const guide = lstatSync(join(directory, name));
      requireValid(guide.isFile() && guide.nlink === 1, 'Expected a regular README.md without links.');
      return false;
    }
    requireValid(validName(name), 'Invalid Marketplace category or item directory name.');
    requireValid(lstatSync(join(directory, name)).isDirectory(), name + ' must be a directory without links.');
    return true;
  });
}

export function checkItems(root, additions = []) {
  const directory = join(root, 'items');
  const stat = lstatSync(directory, { throwIfNoEntry: false });
  requireValid(!stat || stat.isDirectory(), 'items must be a directory without links.');
  const items = [];
  if (stat) {
    for (const category of folders(directory, (name) => Object.hasOwn(categories, name))) {
      const parent = join(directory, category);
      for (const slug of folders(parent, (name) => /^[a-z][a-z0-9-]{0,39}$/.test(name))) {
        items.push({ category, slug });
      }
    }
  }
  const official = join(root, 'official');
  requireValid(lstatSync(official).isDirectory(), 'Expected an official directory without links.');
  const catalog = readJSON(readFile(official, 'catalog.json', 96 * 1024), 'catalog.json');
  requireValid(Array.isArray(catalog?.items), 'Expected an items array in official/catalog.json.');
  requireValid(items.length <= 79, 'At most 79 community publishers are supported.');
  let legacy = catalog.items.length;
  requireValid(legacy + additions.length + items.length <= 384, 'The versioned catalog supports at most 384 items.');
  const catalogLocales = new Set([...catalog.items, ...additions].filter((item) => item?.kind === 'language').map((item) => item.locale));
  for (const { category, slug } of items) {
    try {
      if (!checkItem(join(directory, category, slug), slug, categories[category], catalogLocales)) legacy++;
    } catch (error) {
      throw new Error(category + '/' + slug + ': ' + (error.code ? 'Cannot read files as UTF-8 or binary data.' : error.message));
    }
  }
  requireValid(legacy <= 192, 'The legacy catalog supports at most 192 items.');
  return items.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const count = checkItems(repository);
    console.log('Checked ' + count + ' marketplace submission(s). Manual Studio review is still required.');
  } catch (error) {
    console.error(error.code ? 'Cannot read items.' : error.message);
    process.exitCode = 1;
  }
}
