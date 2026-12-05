/**
 * Type shim for the wasm-pack web build.
 * Used by src/browser.ts and src/browser-worker.ts so the import is typed without needing to reference
 * the actual generated file from TypeScript.
 *
 * A pattern, since an ambient module can't be named by a relative path: it types `'../wasm/lpdf-web.js'`
 * whether or not the generated file is there.
 */
declare module '*/wasm/lpdf-web.js' {
  export class LpdfEngine {
    constructor(license_key: string): LpdfEngine;
    /** Register raw font bytes for a custom font name. */
    load_font(name: string, bytes: Uint8Array): void;
    /** Register raw image bytes (JPEG, PNG, WebP, GIF, TIFF, BMP or SVG) for an image name. */
    load_image(name: string, bytes: Uint8Array): void;
    /** Register the bytes of a file the document carries, under the `ref` or name of its `<file>`. */
    load_file(name: string, bytes: Uint8Array): void;
    /** Register the bytes of an ICC color profile, under the `ref` or name of its `<profile>`. */
    load_profile(name: string, bytes: Uint8Array): void;
    /** Register the text of a file of Markdown rules, under the `src` that names it. */
    load_markdown_styles(src: string, xml: string): void;
    /** Set an optional ISO 8601 creation timestamp for /CreationDate. */
    set_created_on(iso: string): void;
    /** Set the host's clock, in Unix seconds, so the key's expiry can be checked. */
    set_now(unix: bigint): void;
    /**
     * Render XML to binary PDF bytes. The passwords and `skip_encryption` are for a document that asks for
     * encryption in its `<output>`; AES-256 needs 32 or more random `entropy` bytes.
     */
    render_pdf(
      xml: string, json_data: string | null, user_password: string | null, owner_password: string | null,
      skip_encryption: boolean, entropy: Uint8Array,
    ): Uint8Array;
    /** Render a `PdfDocument` tree, as JSON, to binary PDF bytes, with the encryption arguments of `render_pdf`. */
    render_tree_pdf(
      json: string, user_password: string | null, owner_password: string | null, skip_encryption: boolean,
      entropy: Uint8Array,
    ): Uint8Array;
    /**
     * Draw PNG stamps, loaded with `load_image`, over the pages of a PDF, and return it with them as an incremental
     * update. `stamps` is the JSON of the stamps, each naming its image, and `options` the JSON of the options.
     */
    stamp(pdf: Uint8Array, stamps: string, options: string): Uint8Array;
    /**
     * Merge PDFs into one made for printing. `pdfs` holds the files' bytes one after the other, `sources` is the JSON
     * list that cuts them up (`[{ "name": "a.pdf", "length": 1234 }, …]`), and `options` the JSON of the options.
     */
    merge(pdfs: Uint8Array, sources: string, options: string): Uint8Array;
    /**
     * Split a PDF into a PDF for each page scope of `pieces`, the JSON list of the scopes, made as a merge makes its
     * pages. `name` is the file's name, which every error names, and `options` the JSON of the options.
     */
    split(pdf: Uint8Array, name: string, pieces: string, options: string): Uint8Array[];
    /**
     * Split a PDF into pieces of `pages` pages each, the last one shorter when they don't divide, as `split` does. A
     * count that is not whole and 1 or more is refused, naming the file.
     */
    split_every(pdf: Uint8Array, name: string, pages: number, options: string): Uint8Array[];
    /**
     * Render XML with the values of a Factur-X invoice bound under the prefix of `invoice_map`, and make the file a
     * Factur-X invoice with `invoice_xml` attached. `invoice_data` is the JSON of the values read from the invoice.
     */
    render_invoice_pdf(
      xml: string, json_data: string | null, invoice_xml: Uint8Array, invoice_map: string | null, invoice_data: string,
    ): Uint8Array;
    /** Render a `PdfDocument` tree, as JSON, and make the file a Factur-X invoice with `invoice_xml` attached. */
    render_invoice_tree_pdf(json: string, invoice_xml: Uint8Array): Uint8Array;
    /** Read the values of a Factur-X invoice's XML with `invoice_map`, as JSON, under this engine's memory cap. */
    extract_invoice_data(invoice_xml: Uint8Array, invoice_map: string | null): string;
    /** Set the megabytes a render may allocate, 1024 when it isn't set. */
    set_max_memory_mb(mb: number): void;
    free(): void;
    [Symbol.dispose](): void;
  }
  /** What this build makes of a license key, as the JSON report described in `LicenseCheck`. */
  export function check_license(token: string, now_unix: bigint): string;
  export function initSync(module: unknown): void;
  /** Where the engine is loaded from: a URL, a response, the bytes or the compiled module. */
  export type InitInput = string | URL | Request | Response | BufferSource | WebAssembly.Module;
  export default function init(
    source?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | null,
  ): Promise<void>;
}
