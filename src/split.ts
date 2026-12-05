/**
 * Split: an existing PDF cut into pieces, each a PDF made for printing, by `split` and `split_every` on the engine.
 * Shared by the Node.js and browser entry points.
 */
import { checkSource, optionsJson, type PdfSource } from './pdf-source';

/** What a split does beyond its defaults. Each is off by default. */
export interface SplitOptions {
  /**
   * Split a file that is signed. A signature covers the bytes of its own file, so it is lost in the pieces, and what it
   * looked like still prints. Without it, a signed file is an error that names the file.
   */
  allowSigned?: boolean;
  /**
   * Split a file whose owner password restricts printing or copying, which opens without a password. Without it, such a
   * file is an error that names the file.
   */
  allowRestricted?: boolean;
}

/** The names the engine reads the options by. */
const OPTION_NAMES: Record<keyof SplitOptions, string> = {
  allowSigned: 'allow-signed',
  allowRestricted: 'allow-restricted',
};

/**
 * A split as the engine takes it: the file's bytes and name, the JSON list of the pieces' page scopes or the pages of
 * each piece, and the options' JSON.
 */
export type SplitArguments =
  | { split: Uint8Array; name: string; pieces: string; options: string }
  | { split: Uint8Array; name: string; every: number; options: string };

/**
 * A split of `source` into a piece for each page scope of `pieces`, as the engine takes it.
 *
 * @throws {TypeError} when the source is not an object with a `name` and the PDF's bytes in `pdf`, or `pieces` is not
 *   a list.
 */
export function splitRequest(source: PdfSource, pieces: string[], options: SplitOptions = {}): SplitArguments {
  checkSource(source, 'the source');
  if (!Array.isArray(pieces)) {
    throw new TypeError('the pieces must be a list of page scopes, such as "1", "2-4" or "last"');
  }
  return { split: source.pdf, name: source.name, pieces: JSON.stringify(pieces), options: optionsJson(options, OPTION_NAMES) };
}

/**
 * A split of `source` into a piece for each `pages` pages, as the engine takes it. A count of 0 goes to the engine,
 * which refuses it with the file's name, as in every SDK.
 *
 * @throws {TypeError} when the source is not an object with a `name` and the PDF's bytes in `pdf`.
 * @throws {RangeError} when `pages` is not a whole number from 0 to 4294967295, which the engine's call can't take: it
 *   would read -1 as 4294967295 and 2.5 as 2.
 */
export function splitEveryRequest(source: PdfSource, pages: number, options: SplitOptions = {}): SplitArguments {
  checkSource(source, 'the source');
  if (!Number.isInteger(pages) || pages < 0 || pages > 0xFFFF_FFFF) {
    throw new RangeError(`pages is the number of pages a piece holds, from 1 up, not ${pages}`);
  }
  return { split: source.pdf, name: source.name, every: pages, options: optionsJson(options, OPTION_NAMES) };
}
