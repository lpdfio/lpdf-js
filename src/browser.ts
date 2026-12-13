/**
 * lpdf browser entry point (ESM).
 *
 * Unlike the Node.js entry, the browser cannot load files from disk and cannot
 * use `require()`.  The WASM binary must be served as a static asset.
 *
 * Usage:
 *
 *   import { initLpdf } from '@lpdfio/lpdf/browser'
 *
 *   const lpdf = await initLpdf('/assets/lpdf_bg.wasm', licenseKey)
 *   const pdfBytes = await lpdf.render(xmlString)
 *   lpdf.loadFont('Inter', interFontBytes)
 *   const pdfBytes2 = await lpdf.render(xmlString2)
 *
 * Custom fonts must be pre-loaded via `loadFont()`; there is no automatic
 * filesystem fallback in the browser.
 *
 * Renders run on a Web Worker, one at a time, so the page stays responsive. The
 * worker starts from a Blob URL, and the engine is compiled on the page: a page
 * with a Content-Security-Policy allows `blob:` in `worker-src`, and
 * `'wasm-unsafe-eval'` in its `script-src`, or its `default-src` where it sets
 * no `script-src`.
 */
import initWasm, { check_license } from '../wasm/lpdf-web.js';
import { encryptionArguments, maxMemoryMb, type EngineOptions, type RenderOptions } from './_shared';
import type { PdfDocument } from './kit';
import type { LicenseCheck } from './license';
import type { RenderJob, RenderReply } from './render-job';
import { RenderQueue, renderTimeout, type RenderWorker, type RenderWorkerEvents } from './render-queue';
import { stampRequest, type StampAttr, type StampOptions } from './stamp';
import { mergeRequest, type MergeOptions } from './merge';
import type { PdfSource } from './pdf-source';
import { splitEveryRequest, splitRequest, type SplitOptions } from './split';

export type { EngineOptions, RenderOptions } from './_shared';
export type { StampAttr, StampOptions } from './stamp';
export type { PdfSource } from './pdf-source';
export type { MergeOptions } from './merge';
export type { SplitOptions } from './split';
export { LpdfRenderError } from './render-error';
export * from './constants';
export type {
    PdfDocument, LpdfSectionNode, LpdfSectionChild, LpdfLayoutBlock,
    DocumentTokens, DocumentAssets, DocumentMeta, DocumentOutput, SectionAttr, DocumentAttr,
} from './kit';
export type {
    ColumnAttr, RowAttr, GridAttr, ListAttr, LiAttr, FrameAttr, LinkAttr,
    TableAttr, TheadAttr, TrAttr, TdAttr, TextAttr, CodeAttr, SpanAttr, CodeSpanAttr, DividerAttr,
    ImgAttr, ShapeAttr, BarcodeAttr, RegionAttr, FieldAttr, BookmarkAttr, ChartAttr, ChartSeriesAttr, ChartCategoryAttr,
    LayerAttr, RectAttr, CircleAttr, EllipseAttr, LineAttr, PathAttr, TextAtAttr, ImgAtAttr, BarcodeAtAttr,
    FontAttr, ImageAttr, FileAttr, ProfileAttr, LayoutAttr, SpotToken, GradientToken, GradientStop, RulingToken, RulingLines,
    MarkdownAttr, MarkdownStylesAttr, MarkdownH1Attr, MarkdownH2Attr, MarkdownH3Attr, MarkdownH4Attr, MarkdownH5Attr,
    MarkdownH6Attr, MarkdownPAttr, MarkdownCodeAttr, MarkdownQuoteAttr, MarkdownLiAttr, MarkdownHrAttr,
    MarkdownAAttr, MarkdownStrongAttr, MarkdownEmAttr, MarkdownDelAttr, MarkdownTableAttr, MarkdownThAttr, MarkdownTdAttr,
} from './attrs';
export type {
    LpdfNode, LpdfContainerNode, LpdfListNode, LpdfLiNode, LpdfTextNode, LpdfCodeNode, LpdfSpanNode, LpdfCodeSpanNode, LpdfFnNode, LpdfDividerNode,
    LpdfImgNode, LpdfShapeNode, LpdfBarcodeNode, LpdfTableNode, LpdfTheadNode, LpdfTrNode,
    LpdfTdNode, LpdfRegionNode, LpdfFieldNode, LpdfBookmarkNode,
} from './layout';
export type { LpdfCanvasLayerNode, LpdfCanvasPrimitiveNode } from './canvas';

/** Pass as `attrs` when a node has no attributes. Equivalent to `null`. */
export const NoAttr = null;

export type { LicenseCheck, LicenseStatus } from './license';

/**
 * The clock the engine checks a Community key's expiry against; a paid key's term is compared
 * with the engine's release date instead. WebAssembly has none of its own, and an engine that is
 * not told the time skips the check entirely. A `bigint` because the engine takes the seconds as
 * an `i64`.
 */
function nowUnix(): bigint {
    return BigInt(Math.floor(Date.now() / 1000));
}

/** The browser's secure generator, for the entropy of AES-256. */
function secureRandomBytes(count: number): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(count));
}

// Spelled out rather than taken from the engine's glue (`InitInput`): the declarations of this entry reach
// consumers, who have no glue file to resolve it in.
/** Where `initLpdf` loads the engine from: a URL, a response, the bytes or the compiled module, or by default the
 * `lpdf_bg.wasm` the package ships in `dist/wasm`. */
type WasmSource = string | URL | Request | Response | BufferSource | WebAssembly.Module | null | undefined;

/**
 * The engine compiled from `source`, once, for this thread and each worker: a worker started after a timeout
 * instantiates it again without fetching or compiling it.
 */
async function compileEngine(source: WasmSource): Promise<WebAssembly.Module> {
    if (source instanceof WebAssembly.Module) return source;
    // The engine where the package ships it: dist/wasm, beside this file once it is built as dist/browser.js.
    const from = source ?? new URL('wasm/lpdf_bg.wasm', import.meta.url);
    if (typeof from === 'string' || from instanceof URL || from instanceof Request) {
        return compileResponse(await fetch(from));
    }
    if (from instanceof Response) return compileResponse(from);
    return WebAssembly.compile(from);
}

async function compileResponse(response: Response): Promise<WebAssembly.Module> {
    if (!response.ok) {
        throw new Error(`The engine could not be loaded from ${response.url}: ${response.status} ${response.statusText}`);
    }
    // compileStreaming needs the application/wasm type, which not every server sends.
    if (response.headers.get('Content-Type')?.startsWith('application/wasm')) {
        return WebAssembly.compileStreaming(response);
    }
    return WebAssembly.compile(await response.arrayBuffer());
}

/** The worker's code, `src/browser-worker.ts` bundled, which `build-browser.mjs` puts here as text. */
declare const LPDF_RENDER_WORKER: string;

let renderWorkerUrl: string | undefined;

/** Starts a worker on the engine compiled in `module`, which reports to `events`. */
function startBrowserWorker(module: WebAssembly.Module, events: RenderWorkerEvents): RenderWorker {
    renderWorkerUrl ??= URL.createObjectURL(new Blob([LPDF_RENDER_WORKER], { type: 'text/javascript' }));
    const worker = new Worker(renderWorkerUrl, { name: 'lpdf-render' });
    worker.onmessage = (event: MessageEvent<RenderReply>) => events.replied(event.data);
    worker.onerror = event => {
        event.preventDefault();
        events.failed(
            `The render worker failed${event.message ? `: ${event.message}` : ''}. ` +
            'A page with a Content-Security-Policy must allow blob: in worker-src for it.');
    };
    worker.onmessageerror = () => events.failed('A reply of the render worker could not be read.');
    worker.postMessage({ module });
    return {
        post: job => worker.postMessage(job),
        terminate: () => worker.terminate(),
    };
}

export interface LpdfBrowser {
    /**
     * Register raw TTF/OTF bytes for a custom font name used in `<font src="…">`.
     * Call before `render`. Mutates the renderer in-place.
     */
    loadFont(name: string, bytes: Uint8Array): void;
    /**
     * Register raw image bytes (JPEG, PNG, WebP, GIF, TIFF, BMP or SVG) for an image name used in `<img name="…">`.
     * Call before `render`. Mutates the renderer in-place.
     */
    loadImage(name: string, bytes: Uint8Array): void;
    /**
     * Register the bytes of a file the document carries, for the `<file>` of its `<attachments>` whose `ref`, or
     * with no ref whose name, is `name`. A `src` is not read in the browser. Call before `render`.
     */
    loadFile(name: string, bytes: Uint8Array): void;
    /**
     * Register the bytes of an ICC color profile, for the `<profile>` of the document's `<assets>` whose `ref`, or with
     * no ref whose name, is `name`: the press profile a PDF/X document names. A `src` is not read in the browser. Call
     * before `render`.
     */
    loadProfile(name: string, bytes: Uint8Array): void;
    /**
     * Register the text of a file of Markdown rules, the root of which is a `<markdown-styles>`, for the `src` that
     * names it in `<markdown-styles src="…">`. Call before `render`. Mutates the renderer in-place.
     */
    loadMarkdownStyles(src: string, text: string): void;
    /**
     * Render an lpdf XML document or `PdfDocument` tree to PDF bytes.
     * Custom fonts must be registered via `loadFont()`; src-path loading is
     * not available in the browser.
     *
     * The render runs on a Web Worker, after the renders before it. It rejects with an `LpdfRenderError` when the
     * engine refuses the document, when it runs past the `timeout` of `initLpdf`'s options or needs more than their
     * `maxMemoryMb`, or when the engine crashes, after which the next render runs on a fresh engine.
     */
    render(input: string | PdfDocument, options?: RenderOptions): Promise<Uint8Array>;
    /**
     * Draw PNG images over the pages of an existing PDF, and return the PDF with them: the input, byte for byte, with
     * an incremental update after it. A signed file is an error unless `allowSigned` is set: the bytes its signature
     * covers stay, but Acrobat shows the signature as invalid, since the stamp changes a page after signing. Without a
     * license key each stamped page gets the attribution line.
     *
     * The stamp runs on the Web Worker, as a render does, and rejects with an `LpdfRenderError` when the engine
     * refuses the PDF or a stamp.
     *
     * @throws {TypeError} when a stamp's `image` is not the PNG's bytes.
     */
    stamp(pdf: Uint8Array, stamps: StampAttr[], options?: StampOptions): Promise<Uint8Array>;
    /**
     * Merge existing PDFs into one PDF made for printing: each source page drawn on a page of the size it has as a
     * viewer shows it, with the annotations that print flattened from their stored appearances, and its layers carried
     * over. A file that needs a password, a file whose owner restricts printing or copying (unless `allowRestricted`),
     * a signed file (unless `allowSigned`), a form field that has a value and no stored appearance, or a value in a
     * form that asks a viewer to redraw its fields (NeedAppearances), and a file that can't be read are each an error
     * that names the file. `doubleSided` adds a blank side after a document with an odd number of pages. Without a
     * license key each merged page gets the attribution line.
     *
     * The merge runs on the Web Worker, as a render does, and rejects with an `LpdfRenderError` when the engine
     * refuses a file.
     *
     * @throws {TypeError} when a source is not an object with a `name` and the PDF's bytes in `pdf`.
     */
    merge(sources: PdfSource[], options?: MergeOptions): Promise<Uint8Array>;
    /**
     * Split an existing PDF into a PDF for each page scope of `pieces`, such as `3`, `2-4` or `5-last`, and return them
     * in order. A piece holds its scope's pages in the file's order, each once, made as `merge` makes its pages, and
     * holds only what its pages use. The source is refused as `merge` refuses a file, and every error names the file,
     * and the piece and its scope when it is about one. Without a license key each page of each piece gets the
     * attribution line.
     *
     * The split runs on the Web Worker, as a render does, and rejects with an `LpdfRenderError` when the engine
     * refuses the file or a piece.
     *
     * @throws {TypeError} when the source is not an object with a `name` and the PDF's bytes in `pdf`, or `pieces` is
     *   not a list.
     */
    split(source: PdfSource, pieces: string[], options?: SplitOptions): Promise<Uint8Array[]>;
    /**
     * Split an existing PDF into pieces of `pages` pages each, the last one shorter when they don't divide, as `split`
     * does: `splitEvery(source, 1)` is a PDF for each page.
     *
     * @throws {TypeError} when the source is not an object with a `name` and the PDF's bytes in `pdf`.
     */
    splitEvery(source: PdfSource, pages: number, options?: SplitOptions): Promise<Uint8Array[]>;
    /**
     * Ask the engine what a license key is: valid, expired, on a build released after its paid
     * term, for another product, and which license and key it is. Defaults to the key this
     * renderer was created with.
     *
     * The engine's own verdict, from the same code a render runs, so `licensed` here means
     * PDFs come out without the attribution line here.
     */
    checkLicenseKey(key?: string): LicenseCheck;
}

/**
 * Initialise the lpdf WASM engine and return a browser renderer.
 *
 * @param wasmSource  - URL, path string, `Response`, or raw WASM bytes used to
 *                      load `lpdf_bg.wasm`: where the site serves it, such as
 *                      `'/assets/lpdf_bg.wasm'`. Left out, the engine the
 *                      package ships, `dist/wasm/lpdf_bg.wasm`, beside this file.
 * @param licenseKey  - License key. Omit or pass an empty string to render unlicensed,
 *                      which draws the attribution line
 *                      (watermark applied).
 * @param options     - `timeout`: the seconds a render may run, 5 when left out,
 *                      no limit at 0. `maxMemoryMb`: the megabytes a render may
 *                      allocate, 1024 when left out.
 * @throws {RangeError} when `timeout` is negative or not a finite number, or
 *                      `maxMemoryMb` is not a whole number from 1 to 4096.
 */
export async function initLpdf(
    wasmSource?: WasmSource,
    licenseKey = '',
    options: EngineOptions = {},
): Promise<LpdfBrowser> {
    const timeout = renderTimeout(options.timeout);
    const memory = maxMemoryMb(options.maxMemoryMb);
    const module = await compileEngine(wasmSource);
    // This thread keeps an instance for the license check; the renders run on the worker's.
    await initWasm({ module_or_path: module });
    const queue = new RenderQueue(events => startBrowserWorker(module, events));

    const fontMap  = new Map<string, Uint8Array>();
    const imageMap = new Map<string, Uint8Array>();
    const fileMap  = new Map<string, Uint8Array>();
    const profileMap = new Map<string, Uint8Array>();
    const markdownStyles = new Map<string, string>();

    /** A job for `document` alone, which needs none of the files loaded here: a stamp, with its PNGs, a merge or a split. */
    const jobOf = (document: RenderJob['document'], images = new Map<string, Uint8Array>()): RenderJob => ({
        licenseKey,
        now: nowUnix(),
        maxMemoryMb: memory,
        createdOn: undefined,
        fonts: new Map(),
        images,
        files: new Map(),
        profiles: new Map(),
        markdownStyles: new Map(),
        document,
        encryption: [null, null, false, new Uint8Array()],
    });

    return {
        loadFont(name: string, bytes: Uint8Array): void {
            fontMap.set(name, bytes);
        },

        loadImage(name: string, bytes: Uint8Array): void {
            imageMap.set(name, bytes);
        },

        loadFile(name: string, bytes: Uint8Array): void {
            fileMap.set(name, bytes);
        },

        loadProfile(name: string, bytes: Uint8Array): void {
            profileMap.set(name, bytes);
        },

        loadMarkdownStyles(src: string, text: string): void {
            markdownStyles.set(src, text);
        },

        checkLicenseKey(key?: string): LicenseCheck {
            return JSON.parse(check_license(key ?? licenseKey, nowUnix())) as LicenseCheck;
        },

        async render(input: string | PdfDocument, callOptions: RenderOptions = {}): Promise<Uint8Array> {
            // The maps are copied: what is loaded after this call doesn't reach this render.
            const job: RenderJob = {
                licenseKey,
                now: nowUnix(),
                maxMemoryMb: memory,
                createdOn: callOptions.createdOn,
                fonts: new Map(fontMap),
                images: new Map(imageMap),
                files: new Map(fileMap),
                profiles: new Map(profileMap),
                markdownStyles: new Map(markdownStyles),
                document: typeof input === 'string'
                    ? { xml: input, data: callOptions.data != null ? JSON.stringify(callOptions.data) : null }
                    : { tree: JSON.stringify(input) },
                encryption: encryptionArguments(callOptions, secureRandomBytes),
            };
            return queue.render(job, timeout);
        },

        async stamp(pdf: Uint8Array, stamps: StampAttr[], options?: StampOptions): Promise<Uint8Array> {
            const { stamps: json, images, options: optionsJson } = stampRequest(stamps, options);
            return queue.render(jobOf({ pdf, stamps: json, options: optionsJson }, images), timeout);
        },

        async merge(sources: PdfSource[], options?: MergeOptions): Promise<Uint8Array> {
            return queue.render(jobOf(mergeRequest(sources, options)), timeout);
        },

        async split(source: PdfSource, pieces: string[], options?: SplitOptions): Promise<Uint8Array[]> {
            return queue.split(jobOf(splitRequest(source, pieces, options)), timeout);
        },

        async splitEvery(source: PdfSource, pages: number, options?: SplitOptions): Promise<Uint8Array[]> {
            return queue.split(jobOf(splitEveryRequest(source, pages, options)), timeout);
        },
    };
}

