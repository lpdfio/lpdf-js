/**
 * A render as a worker runs it: everything the engine needs, sent in one message, and the reply that comes back.
 * Shared by the Node worker and the browser's.
 */
import { engineCrashed, workOf } from './render-error';
import type { SplitArguments } from './split';

/** The engine's render calls, as wasm-bindgen exposes them in both builds. */
export interface WasmRenderEngine {
    render_pdf(
        xml: string, json_data: string | null, user_password: string | null, owner_password: string | null,
        skip_encryption: boolean, entropy: Uint8Array,
    ): Uint8Array;
    render_tree_pdf(
        json: string, user_password: string | null, owner_password: string | null, skip_encryption: boolean,
        entropy: Uint8Array,
    ): Uint8Array;
    render_invoice_pdf(
        xml: string, json_data: string | null, invoice_xml: Uint8Array, invoice_map: string | null, invoice_data: string,
    ): Uint8Array;
    render_invoice_tree_pdf(json: string, invoice_xml: Uint8Array): Uint8Array;
    extract_invoice_data(invoice_xml: Uint8Array, invoice_map: string | null): string;
    stamp(pdf: Uint8Array, stamps: string, options: string): Uint8Array;
    merge(pdfs: Uint8Array, sources: string, options: string): Uint8Array;
    split(pdf: Uint8Array, name: string, pieces: string, options: string): Uint8Array[];
    split_every(pdf: Uint8Array, name: string, pages: number, options: string): Uint8Array[];
    load_font(name: string, bytes: Uint8Array): void;
    load_image(name: string, bytes: Uint8Array): void;
    load_file(name: string, bytes: Uint8Array): void;
    load_profile(name: string, bytes: Uint8Array): void;
    load_markdown_styles(src: string, xml: string): void;
    set_created_on(iso: string): void;
    set_now(unix: bigint): void;
    set_max_memory_mb(mb: number): void;
    free(): void;
}

/** The user password, the owner password, `skipEncryption` and the entropy, in the order the render calls take them. */
export type EncryptionArguments = [string | null, string | null, boolean, Uint8Array];

/**
 * One render: the document and every file it needs, already read, since a worker reads nothing itself. A stamp runs as
 * a render does, with the PDF and the JSON of its stamps and options as its document and their PNGs as its images, a
 * merge with its files and options, and a split with its file, its pieces and options.
 */
export interface RenderJob {
    licenseKey: string;
    /** The host's clock in Unix seconds, for the key's expiry. */
    now: bigint;
    /** The megabytes the render may allocate. */
    maxMemoryMb: number;
    createdOn: string | undefined;
    fonts: Map<string, Uint8Array>;
    images: Map<string, Uint8Array>;
    files: Map<string, Uint8Array>;
    profiles: Map<string, Uint8Array>;
    markdownStyles: Map<string, string>;
    /**
     * An XML document with its data as JSON, a document tree as JSON, a PDF to stamp, PDFs to merge, or a PDF to
     * split. An invoice of `LCrossIndustryInvoice.generatePdf` comes with the document: its XML, and for a template the
     * map and the values read from the XML, as JSON. Before that render, the invoice comes alone, with its map, to be
     * read.
     */
    document:
        | { xml: string; data: string | null; invoice?: { xml: Uint8Array; map: string | null; data: string } }
        | { tree: string; invoice?: { xml: Uint8Array } }
        | { pdf: Uint8Array; stamps: string; options: string }
        | { pdfs: Uint8Array; sources: string; options: string }
        | SplitArguments
        | { invoiceXml: Uint8Array; invoiceMap: string | null };
    encryption: EncryptionArguments;
}

/**
 * What the worker sends back: the PDF, or for an invoice to read the JSON of its values in UTF-8, the PDFs of a split,
 * or the engine's error. `broken` says that the engine trapped, after which its memory can't be trusted, so the worker
 * is replaced before the next render. A crash of the engine has the error every SDK gives for one, and the engine's
 * own as its `cause`.
 */
export type RenderReply = Made | { error: string; broken: boolean; cause?: string };

/** What an engine made of a job: one file, or the pieces of a split. */
export type Made = { bytes: Uint8Array } | { pieces: Uint8Array[] };

/**
 * Runs a render on an engine of its own, which is freed after it, and returns the PDF or the error. It never throws: a
 * failure is the reply.
 */
export function runRenderJob(createEngine: (licenseKey: string) => WasmRenderEngine, job: RenderJob): RenderReply {
    let engine: WasmRenderEngine | undefined;
    let reply: RenderReply;
    try {
        engine = createEngine(job.licenseKey);
        // Without a clock the engine cannot check the key's expiry, and an expired key renders as though it were
        // current.
        engine.set_now(job.now);
        engine.set_max_memory_mb(job.maxMemoryMb);
        if (job.createdOn) engine.set_created_on(job.createdOn);
        for (const [name, bytes] of job.fonts) engine.load_font(name, bytes);
        for (const [name, bytes] of job.images) engine.load_image(name, bytes);
        for (const [name, bytes] of job.files) engine.load_file(name, bytes);
        for (const [name, bytes] of job.profiles) engine.load_profile(name, bytes);
        for (const [src, text] of job.markdownStyles) engine.load_markdown_styles(src, text);
        reply = made(engine, job);
    } catch (e) {
        // A trap, or the stack running out inside the engine, which some browsers report as a RangeError, leaves the
        // engine part way through a call: its memory can't be trusted. Either is a crash of the engine.
        const crashed = e instanceof WebAssembly.RuntimeError || e instanceof RangeError;
        reply = crashed
            ? { error: engineCrashed(workOf(job.document)), broken: true, cause: `${e.name}: ${e.message}` }
            : { error: e instanceof Error ? e.message : String(e), broken: false };
    }
    // An engine left part way through a call is still borrowed, and wasm-bindgen's free() throws "attempted to take
    // ownership of Rust value while it was borrowed". Such an engine goes with its worker; the reply keeps the
    // engine's own error.
    if (!('error' in reply) || !reply.broken) {
        try {
            engine?.free();
        } catch {
            if ('error' in reply) reply = { ...reply, broken: true };
        }
    }
    return reply;
}

/** What the engine makes of the job's document: a PDF, the JSON of an invoice's values in UTF-8, or a split's PDFs. */
function made(engine: WasmRenderEngine, job: RenderJob): Made {
    const { document } = job;
    if ('split' in document) {
        return {
            pieces: 'pieces' in document
                ? engine.split(document.split, document.name, document.pieces, document.options)
                : engine.split_every(document.split, document.name, document.every, document.options),
        };
    }
    return { bytes: madeFile(engine, document, job.encryption) };
}

/** The one file the engine makes of a document that isn't a split: a PDF, or an invoice's values as JSON in UTF-8. */
function madeFile(
    engine: WasmRenderEngine, document: Exclude<RenderJob['document'], SplitArguments>, encryption: EncryptionArguments,
): Uint8Array {
    if ('invoiceXml' in document) {
        return new TextEncoder().encode(engine.extract_invoice_data(document.invoiceXml, document.invoiceMap));
    }
    if ('xml' in document) {
        return document.invoice
            ? engine.render_invoice_pdf(document.xml, document.data, document.invoice.xml, document.invoice.map, document.invoice.data)
            : engine.render_pdf(document.xml, document.data, ...encryption);
    }
    if ('tree' in document) {
        return document.invoice
            ? engine.render_invoice_tree_pdf(document.tree, document.invoice.xml)
            : engine.render_tree_pdf(document.tree, ...encryption);
    }
    return 'stamps' in document
        ? engine.stamp(document.pdf, document.stamps, document.options)
        : engine.merge(document.pdfs, document.sources, document.options);
}

/**
 * The buffers a reply moves to the other thread instead of copying: those of its bytes, or of each piece of a split,
 * that have a buffer of their own. A view into a larger buffer, such as the engine's memory, is copied.
 */
export function transferList(reply: RenderReply): ArrayBuffer[] {
    const files = 'bytes' in reply ? [reply.bytes] : 'pieces' in reply ? reply.pieces : [];
    return files.flatMap(({ buffer, byteLength }) =>
        buffer instanceof ArrayBuffer && buffer.byteLength === byteLength ? [buffer] : []);
}
