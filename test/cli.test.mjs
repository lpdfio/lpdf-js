// The package's `lpdf` command, as `npx @lpdfio/lpdf` runs it: dist/cli.js in a child process, on files in a
// new folder, with the messages it prints.
//
// Run with: node --test test/cli.test.mjs
//
// Requires the adapter to be compiled first: npm run build

import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { describe, it } from 'node:test';
import { ROOT } from './snapshot_helper.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'dist', 'cli.js');

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

/** A document whose section holds `body`, with `assets` and `output` in their places. */
function doc(body, { assets = '', output = '' } = {}) {
  return `<lpdf version="1"><assets>${assets}</assets><document>${output}<section><layout>${body}</layout></section>`
    + '</document></lpdf>';
}

/** A new folder holding `files`, a name or a path under it for each, and its path. */
function folder(files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'lpdf-cli-'));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  return dir;
}

/** Runs the command in `cwd` with its stdout a pipe, as in a script, and gives what it printed. */
function lpdf(args, cwd) {
  const run = spawnSync(process.execPath, [cli, ...args], { cwd, env: { ...process.env, LPDF_LICENSE_KEY: '' } });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr.toString('utf8') };
}

/** The text drawn on the pages of `pdf`: what its content streams show with `Tj`. */
function drawnText(pdf) {
  const text = Buffer.from(pdf).toString('latin1');
  return [...text.matchAll(/stream\n([\s\S]*?)\nendstream/g)]
    .map((m) => { try { return inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1'); } catch { return ''; } })
    .flatMap((stream) => [...stream.matchAll(/\((.*?)\) Tj/g)].map((m) => m[1]))
    .join(' ');
}

const isPdf = (bytes) => Buffer.from(bytes).subarray(0, 5).toString('ascii') === '%PDF-';

describe('the lpdf command', () => {
  it('is the package\'s bin, a node script', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    assert.equal(pkg.bin.lpdf, 'dist/cli.js');
    assert(readFileSync(cli, 'utf8').startsWith('#!/usr/bin/env node\n'));
  });

  it('lists its subcommands with --help', () => {
    const run = lpdf(['--help'], folder());
    assert.equal(run.status, 0);
    assert.match(run.stderr, /codegen/);
    assert.match(run.stderr, /convert/);
  });

  it('prints its help and fails without a subcommand', () => {
    const run = lpdf([], folder());
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Usage: lpdf <subcommand>/);
  });

  it('names a subcommand it does not know', () => {
    const run = lpdf(['render'], folder());
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Unknown subcommand: render\n/);
  });
});

describe('lpdf convert', () => {
  it('renders an XML file to --output, and prints the file, its size and its pages', () => {
    const dir = folder({ 'doc.xml': doc('<text>Hello</text>') });
    const run = lpdf(['convert', '--input', 'doc.xml', '--output', 'out/doc.pdf'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert(isPdf(readFileSync(join(dir, 'out', 'doc.pdf'))));
    assert.match(run.stdout.toString(), /^ +[\d.]+s +[\d.]+ KB {3}out\/doc\.pdf \(1 page\)\n$/);
  });

  it('names LPDF_LICENSE_KEY in its help, the variable it reads the license key from', () => {
    const run = lpdf(['convert', '--help'], folder());
    assert.equal(run.status, 0);
    assert.match(run.stderr, /\n {2}--license {2}<token> +License token \(or set LPDF_LICENSE_KEY env var\)\n/);
  });

  it('writes the PDF to stdout without --output', () => {
    const dir = folder({ 'doc.xml': doc('<text>Hello</text>') });
    const run = lpdf(['convert', '--input', 'doc.xml'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert(isPdf(run.stdout));
    assert.equal(drawnText(run.stdout).includes('Hello'), true);
  });

  it('binds the document to the JSON of --data', () => {
    const dir = folder({
      'doc.xml': doc('<text data-value="name">Fallback</text>'),
      'data.json': JSON.stringify({ name: 'Acme Inc' }),
    });
    const run = lpdf(['convert', '--input', 'doc.xml', '--data', 'data.json'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert.match(drawnText(run.stdout), /Acme Inc/);
    assert.doesNotMatch(drawnText(run.stdout), /Fallback/);
  });

  it('reads the files a document names relative to it, from another working folder', () => {
    const dir = folder({
      'invoices/doc.xml': '<lpdf version="1"><assets><image name="logo" src="images/logo.png"/></assets><document>'
        + '<section><layout><img name="logo" width="40pt"/></layout></section>'
        + '<section><markdown><markdown-styles src="look.styles.xml"/><markdown-content>Notes</markdown-content></markdown>'
        + '</section></document></lpdf>',
      'invoices/images/logo.png': PIXEL,
      'invoices/look.styles.xml': '<markdown-styles/>',
    });
    const run = lpdf(['convert', '--input', 'invoices/doc.xml', '--output', 'doc.pdf'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert(isPdf(readFileSync(join(dir, 'doc.pdf'))));
  });

  it('reads a font relative to the document, and gives it to the engine under its name', () => {
    // The bytes are not a font, so the engine says which font it was given them for.
    const dir = folder({
      'invoices/doc.xml': doc('<text font="brand">x</text>', { assets: '<font name="brand" src="fonts/brand.ttf"/>' }),
      'invoices/fonts/brand.ttf': 'not a font',
    });
    const run = lpdf(['convert', '--input', 'invoices/doc.xml', '--output', 'doc.pdf'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Render error: .*font 'brand'/);
  });

  for (const [kind, xml, src] of [
    ['font', doc('<text>x</text>', { assets: '<font name="brand" src="fonts/brand.ttf"/>' }), 'fonts/brand.ttf'],
    ['image', doc('<text>x</text>', { assets: '<image name="logo" src="images/logo.png"/>' }), 'images/logo.png'],
    ['styles', '<lpdf version="1"><document><section><markdown><markdown-styles src="styles/look.xml"/>'
      + '<markdown-content>x</markdown-content></markdown></section></document></lpdf>', 'styles/look.xml'],
    ['file', doc('<text>x</text>', { output: '<attachments><file name="terms.txt" src="files/terms.txt"/></attachments>' }),
      'files/terms.txt'],
    ['profile', doc('<text>x</text>', { assets: '<profile name="press" src="profiles/press.icc"/>' }),
      'profiles/press.icc'],
  ]) {
    it(`names the ${kind} it cannot read, by its path from the working folder`, () => {
      const dir = folder({ 'invoices/doc.xml': xml });
      const run = lpdf(['convert', '--input', 'invoices/doc.xml', '--output', 'doc.pdf'], dir);
      assert.equal(run.status, 1);
      assert(run.stderr.startsWith(`Render error: Failed to read the ${kind} '${join('invoices', src)}': `), run.stderr);
      assert.equal(existsSync(join(dir, 'doc.pdf')), false);
    });
  }

  it('names a file it cannot read by its absolute path when the document gives one', () => {
    const missing = join(folder(), 'fonts', 'brand.ttf');
    const dir = folder({ 'invoices/doc.xml': doc('<text>x</text>', { assets: `<font name="brand" src="${missing}"/>` }) });
    const run = lpdf(['convert', '--input', 'invoices/doc.xml', '--output', 'doc.pdf'], dir);
    assert.equal(run.status, 1);
    assert(run.stderr.startsWith(`Render error: Failed to read the font '${missing}': `), run.stderr);
  });

  it('refuses a document that asks for encryption, since it takes no passwords', () => {
    const dir = folder({ 'doc.xml': doc('<text>x</text>', { output: '<output encrypt="aes-256"/>' }) });
    const run = lpdf(['convert', '--input', 'doc.xml', '--output', 'doc.pdf'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /the document asks for encryption in its <output>, and the command line takes no passwords/);
    assert.match(run.stderr, /--skip-encryption/);
  });

  it('renders that document unencrypted with --skip-encryption', () => {
    const dir = folder({ 'doc.xml': doc('<text>x</text>', { output: '<output encrypt="aes-256"/>' }) });
    const run = lpdf(['convert', '--input', 'doc.xml', '--skip-encryption'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(Buffer.from(run.stdout).toString('latin1').includes('/Encrypt'), false);
  });

  it('names the JSON of --data it cannot parse, with no render error around it', () => {
    const dir = folder({ 'doc.xml': doc('<text>x</text>'), 'data.json': '{ "name": ' });
    const run = lpdf(['convert', '--input', 'doc.xml', '--data', 'data.json'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Invalid JSON in 'data\.json': /);
  });

  it('names an input it cannot read', () => {
    const run = lpdf(['convert', '--input', 'missing.xml'], folder());
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Failed to read 'missing\.xml': /);
  });

  it('gives the engine\'s error on a document it refuses', () => {
    const dir = folder({ 'doc.xml': doc('<text colour="red">x</text>') });
    const run = lpdf(['convert', '--input', 'doc.xml'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^Render error: /);
  });

  it('refuses an argument it does not know, and an option with no value', () => {
    const dir = folder({ 'doc.xml': doc('<text>x</text>') });
    assert.match(lpdf(['convert', '--input', 'doc.xml', '--pages', '2'], dir).stderr, /^Unknown argument: --pages\n/);
    assert.match(lpdf(['convert', '--input'], dir).stderr, /^--input requires a value\n/);
    assert.match(lpdf(['convert'], dir).stderr, /^--input is required\n/);
  });
});

describe('lpdf convert with a .md file', () => {
  const page = '---\ntitle: Field notes\n---\n# Heading\n\nSome text.\n\n![A pixel](images/pixel.png)\n';
  const template = '<lpdf version="1"><document>'
    + '<section><layout><text data-value="title">-</text><text data-value="author">-</text></layout></section>'
    + '<section><markdown><markdown-content data-value="markdown"/></markdown></section></document></lpdf>';

  it('renders it in the default template, with its images read relative to it', () => {
    const dir = folder({ 'notes/notes.md': page, 'notes/images/pixel.png': PIXEL });
    const run = lpdf(['convert', '--input', 'notes/notes.md'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert.match(drawnText(run.stdout), /Heading/);
    assert.match(drawnText(run.stdout), /Page 1 of 1/);
  });

  it('names an image of the file it cannot read', () => {
    const dir = folder({ 'notes/notes.md': page });
    const run = lpdf(['convert', '--input', 'notes/notes.md'], dir);
    assert.equal(run.status, 1);
    assert(run.stderr.startsWith(`Render error: Failed to read the image '${join('notes', 'images', 'pixel.png')}': `),
      run.stderr);
  });

  it('reads an image the file gives by its absolute path from there, and names it by that path', () => {
    const images = folder({ 'pixel.png': PIXEL });
    const absolute = (src) => `# Heading\n\n![A pixel](${src})\n`;
    const dir = folder({ 'notes/found.md': absolute(join(images, 'pixel.png')), 'notes/missing.md': absolute(join(images, 'gone.png')) });
    const found = lpdf(['convert', '--input', 'notes/found.md'], dir);
    assert.equal(found.status, 0, found.stderr);
    assert(isPdf(found.stdout));
    const missing = lpdf(['convert', '--input', 'notes/missing.md'], dir);
    assert.equal(missing.status, 1);
    assert(missing.stderr.startsWith(`Render error: Failed to read the image '${join(images, 'gone.png')}': `),
      missing.stderr);
  });

  it('renders it in --template, with its front matter and the fields of --data as the data', () => {
    const dir = folder({
      'notes/notes.md': page,
      'notes/images/pixel.png': PIXEL,
      'templates/note.xml': template,
      'extra.json': JSON.stringify({ author: 'R. Okafor', markdown: 'not the text' }),
    });
    const run = lpdf(['convert', '--input', 'notes/notes.md', '--template', 'templates/note.xml', '--data', 'extra.json'],
      dir);
    assert.equal(run.status, 0, run.stderr);
    const text = drawnText(run.stdout);
    assert.match(text, /Field notes/);
    assert.match(text, /R\. Okafor/);
    assert.match(text, /Heading/);
    assert.doesNotMatch(text, /not the text/);
  });

  it('refuses --data that is not a JSON object', () => {
    const dir = folder({ 'notes.md': '# Heading\n', 'list.json': '[1, 2]' });
    const run = lpdf(['convert', '--input', 'notes.md', '--data', 'list.json'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /'list\.json' must hold a JSON object, to go with the fields of the \.md file/);
  });

  it('refuses --template with an XML file', () => {
    const dir = folder({ 'doc.xml': doc('<text>x</text>'), 'template.xml': template });
    const run = lpdf(['convert', '--input', 'doc.xml', '--template', 'template.xml'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^--template is the template of a \.md file; 'doc\.xml' is not one\n/);
  });
});

describe('lpdf convert and the date of a file', () => {
  // Core's test font: CI copies core's test/assets beside the tests, and in a core checkout ROOT is core.
  const FONT = join(ROOT, 'test', 'assets', 'fonts', 'SourceSans3-Regular.otf');
  const fontDoc = (output) => doc('<text>Hello</text>', { assets: `<font name="body" src="${FONT}"/>`, output })
    .replace('<document>', '<document font="body">');
  const now = () => new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  /** The `YYYYMMDDHHmmSS` of the PDF's `/CreationDate`, or null. */
  const creationDate = (pdf) => Buffer.from(pdf).toString('latin1').match(/\/CreationDate \(D:(\d{14})/)?.[1] ?? null;

  it('dates a document that asks for PDF/A with the time it renders', () => {
    const dir = folder({ 'doc.xml': fontDoc('<output pdfa="2b"/>') });
    const before = now();
    const run = lpdf(['convert', '--input', 'doc.xml', '--output', 'doc.pdf'], dir);
    const after = now();
    assert.equal(run.status, 0, run.stderr);
    const date = creationDate(readFileSync(join(dir, 'doc.pdf')));
    assert(date !== null && before <= date && date <= after, `${before} <= ${date} <= ${after}`);
  });

  it('leaves a document that asks for no standard undated, so it gives the same bytes', () => {
    const dir = folder({ 'doc.xml': fontDoc('') });
    const first = lpdf(['convert', '--input', 'doc.xml'], dir);
    const second = lpdf(['convert', '--input', 'doc.xml'], dir);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(creationDate(first.stdout), null);
    assert.deepEqual(first.stdout, second.stdout);
  });

  it('dates a .md file in a template that asks for PDF/A with the time it renders', () => {
    const template = `<lpdf version="1"><assets><font name="body" src="${FONT}"/></assets><document font="body">`
      + '<output pdfa="2b"/><section><markdown><markdown-content data-value="markdown"/></markdown></section>'
      + '</document></lpdf>';
    const dir = folder({ 'archive.xml': template, 'notes.md': 'Notes to keep\n' });
    const before = now();
    const run = lpdf(['convert', '--input', 'notes.md', '--template', 'archive.xml', '--output', 'notes.pdf'], dir);
    const after = now();
    assert.equal(run.status, 0, run.stderr);
    const date = creationDate(readFileSync(join(dir, 'notes.pdf')));
    assert(date !== null && before <= date && date <= after, `${before} <= ${date} <= ${after}`);
  });

  it('dates the PDF/A document of a folder and not the others', () => {
    const dir = folder({ 'in/archive.xml': fontDoc('<output pdfa="2b"/>'), 'in/plain.xml': fontDoc('') });
    const run = lpdf(['convert', '--input', 'in', '--output', 'out'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stderr, '');
    assert.notEqual(creationDate(readFileSync(join(dir, 'out', 'archive.pdf'))), null);
    assert.equal(creationDate(readFileSync(join(dir, 'out', 'plain.pdf'))), null);
  });
});

describe('lpdf convert with a folder', () => {
  it('renders each XML file, each with the files it names, and skips one that fails with its error', () => {
    const dir = folder({
      'in/a.xml': doc('<img name="logo" width="40pt"/>', { assets: '<image name="logo" src="logo.png"/>' }),
      'in/logo.png': PIXEL,
      'in/b.xml': doc('<text colour="red">x</text>'),
      'in/c.xml': doc('<text>C</text>'),
      'in/notes.txt': 'not a document',
    });
    const run = lpdf(['convert', '--input', 'in', '--output', 'out'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert(isPdf(readFileSync(join(dir, 'out', 'a.pdf'))));
    assert(isPdf(readFileSync(join(dir, 'out', 'c.pdf'))));
    assert.equal(existsSync(join(dir, 'out', 'b.pdf')), false);
    assert.match(run.stderr, new RegExp(`^Skipping '${join('in', 'b.xml')}': `));
    assert.match(run.stdout.toString(), /out\/a\.pdf \(1 page\)\n.*out\/c\.pdf \(1 page\)\n$/);
  });

  it('needs --output, and takes neither --data nor --template', () => {
    const dir = folder({ 'in/a.xml': doc('<text>A</text>'), 'data.json': '{}' });
    assert.match(lpdf(['convert', '--input', 'in'], dir).stderr, /^--output <dir> is required when --input is a folder\n/);
    assert.match(lpdf(['convert', '--input', 'in', '--output', 'out', '--data', 'data.json'], dir).stderr,
      /^--data takes one file and cannot be used when --input is a folder\n/);
    assert.match(lpdf(['convert', '--input', 'in', '--output', 'out', '--template', 'a.xml'], dir).stderr,
      /^--template takes one \.md file and cannot be used when --input is a folder\n/);
  });

  it('says when the folder holds no XML file', () => {
    const dir = folder({ 'in/notes.txt': 'x' });
    const run = lpdf(['convert', '--input', 'in', '--output', 'out'], dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^No \.xml files found in 'in'\n/);
  });
});

describe('lpdf codegen', () => {
  const xml = doc('<text>Hello</text>');

  it('writes the SDK code of a document to stdout', () => {
    const dir = folder({ 'doc.xml': xml });
    const run = lpdf(['codegen', '--input', 'doc.xml', '--target', 'js'], dir);
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout.toString(), /L\.text\(/);
  });

  it('writes it to --output, with the indent asked for', () => {
    const dir = folder({ 'doc.xml': xml });
    const run = lpdf(['codegen', '--input', 'doc.xml', '--target', 'python', '--indent', '2', '--output', 'gen/doc.py'],
      dir);
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout.toString(), /gen\/doc\.py\n$/);
    const source = readFileSync(join(dir, 'gen', 'doc.py'), 'utf8');
    assert.match(source, /\n {2}L\.section\(/);
  });

  it('needs --target, and refuses one it does not know', () => {
    const dir = folder({ 'doc.xml': xml });
    assert.match(lpdf(['codegen', '--input', 'doc.xml'], dir).stderr, /^--target is required\n/);
    assert.match(lpdf(['codegen', '--input', 'doc.xml', '--target', 'cobol'], dir).stderr, /^Codegen error: /);
    assert.match(lpdf(['codegen', '--input', 'doc.xml', '--target', 'js', '--indent', 'two'], dir).stderr,
      /^--indent must be 2 or 4\n/);
  });
});
