/**
 * An existing PDF that a merge or a split reads, and what both calls share: the check of a source and the JSON of their
 * options. Shared by the Node.js and browser entry points.
 */

/** An existing PDF to merge or split: its name, which every error about it names, and its bytes. */
export interface PdfSource {
  /** The file's name, such as `contract-b.pdf`. Every error about the file names it. */
  name: string;
  /** The PDF's bytes. */
  pdf: Uint8Array;
}

/**
 * Checks that `source` is a `PdfSource`.
 *
 * @param which - The source as the error names it, such as `source 2` or `the source`.
 * @throws {TypeError} when it is not an object with a `name` and the PDF's bytes in `pdf`.
 */
export function checkSource(source: PdfSource, which: string): void {
  if (source === null || typeof source !== 'object' || typeof source.name !== 'string') {
    throw new TypeError(`${which}: must be an object with a name, a string, and the PDF's bytes in pdf`);
  }
  if (!(source.pdf instanceof Uint8Array)) {
    throw new TypeError(`${which} (${source.name}): pdf must be the PDF's bytes, a Uint8Array`);
  }
}

/**
 * The JSON of a call's options, each under the name the engine reads it by. An option the engine doesn't have is passed
 * on as it is, for the engine to refuse by name.
 */
export function optionsJson<T extends object>(options: T | undefined, names: Record<keyof T, string>): string {
  return JSON.stringify(Object.fromEntries(
    Object.entries(options ?? {}).map(([key, value]) => [names[key as keyof T] ?? key, value]),
  ));
}
