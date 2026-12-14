#!/usr/bin/env node
/**
 * The `lpdf` command of the package: `npx @lpdfio/lpdf convert …` and `codegen …`, or `lpdf …` after
 * `npm install -g @lpdfio/lpdf`. It takes the flags of Lpdf's native command and gives its messages, so one page
 * of the docs covers both; `license` and `benchmark` are the native command's only.
 *
 * A render runs on the SDK's engine, with its time limit and memory cap. The files the XML names with a `src`
 * (fonts, images, the files it carries, colour profiles, files of Markdown rules) are read here, relative to the
 * XML file, and a file that can't be read is an error that names it: where the SDK leaves a missing font to
 * Helvetica, the command says so.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PdfEngine, extractAssetSrcs, markdownStylesSrcs, xmlElements } from './engine';

/** The engine's functions that run on this thread, as wasm-bindgen exposes them. */
interface CommandEngine {
  codegen_wasm(xml: string, options_json: string): string;
  markdown_template(): string;
  markdown_file_images(markdown: string): string;
  markdown_declare_images(template: string, srcs: string): string;
  markdown_file_data(markdown: string): string;
}

/** An error that ends the command with its message and exit code 1. */
class CommandError extends Error {}

/** A file that can't be read, or a `--data` file that isn't JSON: the native command says so as it is, not as a render error. */
class InputError extends CommandError {}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const wasm = (): CommandEngine => require('./wasm/lpdf.js') as CommandEngine;

/** The environment variable `convert` reads the license key from when the command line gives none, as the native command does. */
const LICENSE_KEY_VAR = 'LPDF_LICENSE_KEY';

function fail(message: string): never {
  throw new CommandError(message);
}

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function requireArg(args: string[], i: number, flag: string): string {
  const value = args[i];
  if (value === undefined) fail(`${flag} requires a value`);
  return value;
}

function readText(file: string): string {
  try {
    return readFileSync(file, 'utf8');
  } catch (e) {
    throw new InputError(`Failed to read '${file}': ${errorText(e)}`);
  }
}

/** A `--data` file, checked to be JSON so that a syntax error names the file. */
function readJson(file: string): unknown {
  const text = readText(file);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new InputError(`Invalid JSON in '${file}': ${errorText(e)}`);
  }
}

function isMarkdownFile(file: string): boolean {
  return /\.(md|markdown)$/i.test(file);
}

function isDirectory(file: string): boolean {
  try {
    return statSync(file).isDirectory();
  } catch {
    return false;
  }
}

/** A path as the output line shows it: relative to the working directory when it is inside it. */
function toRelative(file: string): string {
  const absolute = path.resolve(file);
  const cwd = process.cwd();
  if (absolute.startsWith(cwd + path.sep)) return absolute.slice(cwd.length + 1);
  return file;
}

function formatSize(bytes: number): string {
  const KB = 1024;
  const MB = 1024 * 1024;
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  if (bytes >= KB) return `${(bytes / KB).toFixed(1)} KB`;
  return `${bytes} B`;
}

/** The pages of a PDF, counted as the native command counts them: each `/Type /Page` that is not `/Type /Pages`. */
function countPages(pdf: Uint8Array): number {
  const needle = Buffer.from('/Type /Page');
  const bytes = Buffer.from(pdf.buffer, pdf.byteOffset, pdf.byteLength);
  let count = 0;
  for (let at = bytes.indexOf(needle); at !== -1; at = bytes.indexOf(needle, at + 1)) {
    if (bytes[at + needle.length] !== 0x73) count++;
  }
  return count;
}

/** One output line, with the time and the size in fixed columns: `  0.00575s     5.7 KB   out/file.pdf (4 pages)`. */
function printOutput(file: string, seconds: number, size: number, pages?: number): void {
  const time = `${seconds.toFixed(5)}s`.padStart(10);
  const sizeText = formatSize(size).padStart(9);
  const tail = pages === undefined ? '' : ` (${pages} ${pages === 1 ? 'page' : 'pages'})`;
  console.log(`${time}  ${sizeText}   ${file}${tail}`);
}

function writeOutput(file: string, bytes: Uint8Array | string): void {
  const parent = path.dirname(file);
  if (parent && parent !== '.') {
    try {
      mkdirSync(parent, { recursive: true });
    } catch (e) {
      fail(`Failed to create output directory: ${errorText(e)}`);
    }
  }
  try {
    writeFileSync(file, bytes);
  } catch (e) {
    fail(`Failed to write '${file}': ${errorText(e)}`);
  }
}

// ── Help ──────────────────────────────────────────────────────────────────────

function printTopHelp(): void {
  console.error('Usage: lpdf <subcommand> [options]');
  console.error();
  console.error('Subcommands:');
  console.error('  codegen     Generate SDK source code from an LPDF XML file');
  console.error('  convert     Render an LPDF XML file to PDF');
  console.error();
  console.error('Run `lpdf <subcommand> --help` for subcommand options.');
}

function printCodegenHelp(): void {
  console.error('Usage: lpdf codegen --input <file.xml> --target <lang> [options]');
  console.error();
  console.error('Options:');
  console.error('  --input  <file.xml>   LPDF XML source (required)');
  console.error('  --target <lang>       Output language: js, dotnet, php, python, java (required)');
  console.error('  --output <file>       Write to file instead of stdout');
  console.error('  --indent <2|4>        Indentation width (default: 4)');
}

function printConvertHelp(): void {
  console.error('Usage: lpdf convert --input <file.xml|file.md|dir> [options]');
  console.error();
  console.error('Options:');
  console.error('  --input    <file.xml|file.md|dir>');
  console.error('                             LPDF XML source file, a Markdown file, or a folder for batch conversion');
  console.error('  --output   <file.pdf|dir>  Write PDF to file instead of stdout; required for folder input');
  console.error("  --data     <file.json>     JSON the document's data-* attributes read; not with folder input.");
  console.error("                             With a .md file, an object whose fields go with the file's front matter");
  console.error('  --template <file.xml>      The document a .md file is rendered in, which holds a <markdown> that reads');
  console.error('                             the text from the data "markdown" and the front matter from the other fields.');
  console.error('                             Without it, a page of A4 with the page number');
  console.error(`  --license  <token>         License token (or set ${LICENSE_KEY_VAR} env var)`);
  console.error('  --skip-encryption          Render a document whose <output> asks for encryption unencrypted. The command');
  console.error('                             line takes no passwords, which would show to anyone on the machine; an SDK does');
  console.error();
  console.error('The fonts, images, files, colour profiles and <markdown-styles src> a document names are read');
  console.error('relative to the file that names them; the images of a .md file, relative to it.');
}

// ── codegen ───────────────────────────────────────────────────────────────────

function codegen(args: string[]): void {
  let input: string | undefined;
  let target: string | undefined;
  let output: string | undefined;
  let indent = 4;
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--help':
      case '-h':
        printCodegenHelp();
        return;
      case '--input': input = requireArg(args, ++i, '--input'); break;
      case '--target': target = requireArg(args, ++i, '--target'); break;
      case '--output': output = requireArg(args, ++i, '--output'); break;
      case '--indent': {
        const value = requireArg(args, ++i, '--indent');
        if (!/^\d{1,3}$/.test(value) || Number(value) > 255) fail('--indent must be 2 or 4');
        indent = Number(value);
        break;
      }
      default: fail(`Unknown argument: ${args[i]}`);
    }
  }
  if (input === undefined) fail('--input is required');
  if (target === undefined) fail('--target is required');

  const xml = readText(input);
  const started = performance.now();
  let source: string;
  try {
    source = wasm().codegen_wasm(xml, JSON.stringify({ target, indent }));
  } catch (e) {
    return fail(`Codegen error: ${errorText(e)}`);
  }
  const seconds = (performance.now() - started) / 1000;
  if (output === undefined) {
    writeStdout(source);
    return;
  }
  writeOutput(output, source);
  printOutput(toRelative(output), seconds, Buffer.byteLength(source));
}

/** Writes to stdout, and fails as the native command does when what reads it stops early, with no stack trace. */
function writeStdout(bytes: string | Uint8Array): void {
  process.stdout.on('error', e => {
    console.error(`Failed to write to stdout: ${errorText(e)}`);
    process.exit(1);
  });
  process.stdout.write(bytes);
}

// ── convert ───────────────────────────────────────────────────────────────────

interface ConvertOptions {
  license: string;
  skipEncryption: boolean;
}

/** The native command's check: the command line takes no passwords, so encryption is skipped only when asked. */
function checkEncryption(xml: string, skipEncryption: boolean): void {
  const asks = xmlElements(xml, 'output').some(attributes => attributes.has('encrypt'));
  if (asks && !skipEncryption) {
    fail('the document asks for encryption in its <output>, and the command line takes no passwords: add ' +
      '--skip-encryption to render it unencrypted, or render it with an SDK, which takes the passwords with the render');
  }
}

/**
 * The native command's date: a file that meets PDF/A, PDF/UA or PDF/X carries the date it is made, and the engine has
 * no clock, so a document whose `<output>` asks for one is dated `now`, to the second in UTC. Any other is left
 * undated, so the same input gives the same bytes.
 */
function createdOnFor(xml: string, now: Date): string | undefined {
  const standards = ['pdfa', 'pdfua', 'pdfx'];
  const asks = xmlElements(xml, 'output').some(attributes => standards.some(name => attributes.has(name)));
  return asks ? now.toISOString().replace(/\.\d+Z$/, 'Z') : undefined;
}

function engineFor(options: ConvertOptions): PdfEngine {
  const engine = new PdfEngine();
  if (options.license) engine.setLicenseKey(options.license);
  return engine;
}

/** A `src` as the native command names it: an absolute path as it is, a relative one after the folder it is read from. */
function shownPath(base: string, src: string): string {
  return path.isAbsolute(src) ? src : path.join(base, src);
}

/**
 * Loads into `engine` the files `xml` names with a `src`, read relative to `base`. The images of a `.md` file are
 * named `markdown-image-N` and loaded apart, so they are skipped here.
 */
function loadSources(engine: PdfEngine, xml: string, base: string): void {
  const read = (kind: string, src: string): Buffer => {
    try {
      return readFileSync(path.resolve(base, src));
    } catch (e) {
      return fail(`Failed to read the ${kind} '${shownPath(base, src)}': ${errorText(e)}`);
    }
  };
  for (const [key, src] of extractAssetSrcs(xml, 'font')) engine.loadFont(key, read('font', src));
  for (const [key, src] of extractAssetSrcs(xml, 'image')) {
    if (!key.startsWith('markdown-image-')) engine.loadImage(key, read('image', src));
  }
  for (const src of markdownStylesSrcs(xml)) engine.loadMarkdownStyles(src, read('styles', src).toString('utf8'));
  for (const [key, src] of extractAssetSrcs(xml, 'file')) engine.loadFile(key, read('file', src));
  for (const [key, src] of extractAssetSrcs(xml, 'profile')) engine.loadProfile(key, read('profile', src));
}

async function renderXmlFile(
  input: string,
  data: string | undefined,
  options: ConvertOptions,
  now = new Date(),
): Promise<Uint8Array> {
  const xml = readText(input);
  checkEncryption(xml, options.skipEncryption);
  const json = data === undefined ? undefined : readJson(data);
  const engine = engineFor(options);
  loadSources(engine, xml, path.dirname(input));
  return engine.render(xml, {
    data: json as Record<string, unknown> | undefined,
    skipEncryption: options.skipEncryption,
    createdOn: createdOnFor(xml, now),
  });
}

/**
 * A `.md` file in a template, the one given or the default. Its text and front matter are the template's data,
 * `--data` adds to them, and its images are read relative to it.
 */
async function renderMarkdownFile(
  input: string,
  template: string | undefined,
  data: string | undefined,
  options: ConvertOptions,
): Promise<Uint8Array> {
  const engineFns = wasm();
  const markdown = readText(input);
  const templateXml = template === undefined ? engineFns.markdown_template() : readText(template);
  checkEncryption(templateXml, options.skipEncryption);
  const images = JSON.parse(engineFns.markdown_file_images(markdown)) as string[];
  let xml: string;
  try {
    xml = engineFns.markdown_declare_images(templateXml, JSON.stringify(images));
  } catch (e) {
    return fail(errorText(e));
  }

  // The file's own data, over which what --data says is laid, but never the text of the file.
  const fields = JSON.parse(engineFns.markdown_file_data(markdown)) as Record<string, unknown>;
  if (data !== undefined) {
    const extra = readJson(data);
    if (extra === null || typeof extra !== 'object' || Array.isArray(extra)) {
      fail(`'${data}' must hold a JSON object, to go with the fields of the .md file`);
    }
    for (const [key, value] of Object.entries(extra as Record<string, unknown>)) {
      if (key !== 'markdown') fields[key] = value;
    }
  }

  const engine = engineFor(options);
  loadSources(engine, xml, template === undefined ? '' : path.dirname(template));
  const markdownDir = path.dirname(input);
  images.forEach((src, index) => {
    let bytes: Buffer;
    try {
      bytes = readFileSync(path.resolve(markdownDir, src));
    } catch (e) {
      return fail(`Failed to read the image '${shownPath(markdownDir, src)}': ${errorText(e)}`);
    }
    engine.loadImage(`markdown-image-${index + 1}`, bytes);
  });
  return engine.render(xml, {
    data: fields,
    skipEncryption: options.skipEncryption,
    createdOn: createdOnFor(xml, new Date()),
  });
}

/** Every `.xml` file of a folder, each to `<name>.pdf` in `outputDir`; a file that fails is skipped with its error. */
async function convertFolder(inputDir: string, outputDir: string, options: ConvertOptions): Promise<void> {
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (e) {
    fail(`Failed to create output directory '${outputDir}': ${errorText(e)}`);
  }
  let names: string[];
  try {
    names = readdirSync(inputDir).filter(name => name.endsWith('.xml')).sort();
  } catch (e) {
    return fail(`Failed to read directory '${inputDir}': ${errorText(e)}`);
  }
  if (names.length === 0) fail(`No .xml files found in '${inputDir}'`);

  // One reading for the whole folder, as the native command does: its dated files share one date.
  const now = new Date();

  for (const name of names) {
    const xmlPath = path.join(inputDir, name);
    const stem = name.replace(/\.xml$/, '').replace(/\.lpdf$/, '');
    const outPath = path.join(outputDir, `${stem}.pdf`);
    const started = performance.now();
    let pdf: Uint8Array;
    try {
      pdf = await renderXmlFile(xmlPath, undefined, options, now);
    } catch (e) {
      console.error(`Skipping '${xmlPath}': ${errorText(e)}`);
      continue;
    }
    const seconds = (performance.now() - started) / 1000;
    try {
      writeFileSync(outPath, pdf);
    } catch (e) {
      console.error(`Failed to write '${outPath}': ${errorText(e)}`);
      continue;
    }
    printOutput(toRelative(outPath), seconds, pdf.length, countPages(pdf));
  }
}

async function convert(args: string[]): Promise<void> {
  let input: string | undefined;
  let output: string | undefined;
  let data: string | undefined;
  let template: string | undefined;
  const options: ConvertOptions = { license: process.env[LICENSE_KEY_VAR] ?? '', skipEncryption: false };
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--help':
      case '-h':
        printConvertHelp();
        return;
      case '--template': template = requireArg(args, ++i, '--template'); break;
      case '--input': input = requireArg(args, ++i, '--input'); break;
      case '--output': output = requireArg(args, ++i, '--output'); break;
      case '--data': data = requireArg(args, ++i, '--data'); break;
      case '--license': options.license = requireArg(args, ++i, '--license'); break;
      case '--skip-encryption': options.skipEncryption = true; break;
      default: fail(`Unknown argument: ${args[i]}`);
    }
  }
  if (input === undefined) fail('--input is required');

  if (isDirectory(input)) {
    if (template !== undefined) fail('--template takes one .md file and cannot be used when --input is a folder');
    if (data !== undefined) fail('--data takes one file and cannot be used when --input is a folder');
    if (output === undefined) fail('--output <dir> is required when --input is a folder');
    await convertFolder(input, output, options);
    return;
  }

  const markdown = isMarkdownFile(input);
  if (template !== undefined && !markdown) fail(`--template is the template of a .md file; '${input}' is not one`);
  if (output === undefined && process.stdout.isTTY) {
    fail('stdout is a terminal — use --output <file.pdf> to write to a file');
  }

  const started = performance.now();
  let pdf: Uint8Array;
  try {
    pdf = markdown
      ? await renderMarkdownFile(input, template, data, options)
      : await renderXmlFile(input, data, options);
  } catch (e) {
    if (e instanceof InputError) throw e;
    return fail(`Render error: ${errorText(e)}`);
  }
  const seconds = (performance.now() - started) / 1000;

  if (output === undefined) {
    writeStdout(pdf);
    return;
  }
  writeOutput(output, pdf);
  printOutput(toRelative(output), seconds, pdf.length, countPages(pdf));
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main(argv: string[]): Promise<void> {
  const [command, ...args] = argv;
  switch (command) {
    case 'codegen': return codegen(args);
    case 'convert': return convert(args);
    case '--help':
    case '-h':
      printTopHelp();
      return;
    case undefined:
      printTopHelp();
      process.exitCode = 1;
      return;
    default:
      console.error(`Unknown subcommand: ${command}`);
      printTopHelp();
      process.exitCode = 1;
  }
}

main(process.argv.slice(2)).catch(e => {
  console.error(e instanceof CommandError ? e.message : errorText(e));
  process.exitCode = 1;
});

// The bin is a script, and exports nothing to the package.
export {};
