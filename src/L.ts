import type { DocumentAssets, DocumentTokens, PdfDocument } from './kit';
import { LpdfKit } from './kit';
import { LpdfLayout } from './layout';
import { LpdfCanvas } from './canvas';
import { LpdfMarkdown } from './markdown';
import { LpdfChart } from './chart';
import type { EngineOptions } from './_shared';
import { PdfEngine } from './engine';
import { kitToXml } from './kit-to-xml';

/** Pass as `attrs` when a node has no attributes. Equivalent to `null`. */
export const NoAttr = null;

/**
 * Unified lpdf facade.
 *
 * All document, layout, and layer factory methods are available as flat
 * properties on this object. Construction-time configuration is handled via
 * `L.engine()`.
 *
 * @example
 * ```ts
 * import { L, NoAttr } from '@lpdfio/lpdf';
 *
 * const engine = L.engine();
 * if (process.env.LPDF_LICENSE_KEY) engine.setLicenseKey(process.env.LPDF_LICENSE_KEY);
 *
 * const doc = L.document(NoAttr, [
 *   L.section(NoAttr, [
 *     L.layout(null, [ L.text(NoAttr, ['Hello']) ]),
 *   ]),
 * ]);
 *
 * const pdf = await engine.render(doc);
 * ```
 */
export const L = Object.freeze({
    /**
     * Create a new {@link PdfEngine} instance. Call `.setLicenseKey()` to configure.
     *
     * @param options - `timeout`: the seconds a render may run, 5 when left out, no limit at 0. `maxMemoryMb`: the
     *   megabytes a render may allocate, 1024 when left out, from 1 to 4096.
     */
    engine: (options?: EngineOptions): PdfEngine => new PdfEngine(options),

    /** Convert a `PdfDocument` tree to an lpdf XML string. */
    toXml: (doc: PdfDocument): string => kitToXml(doc),

    // ── Kit ───────────────────────────────────────────────────────────────────
    document: LpdfKit.document,
    section:  LpdfKit.section,
    layout:   LpdfKit.layout,
    markdown: LpdfMarkdown.markdown,
    assets:   (attrs: DocumentAssets): DocumentAssets => attrs,
    tokens:   (attrs: DocumentTokens): DocumentTokens => attrs,

    // ── Layout ────────────────────────────────────────────────────────────────
    column:  LpdfLayout.column,
    row:     LpdfLayout.row,
    grid:    LpdfLayout.grid,
    list:    LpdfLayout.list,
    li:      LpdfLayout.li,
    frame:   LpdfLayout.frame,
    link:    LpdfLayout.link,
    table:   LpdfLayout.table,
    thead:   LpdfLayout.thead,
    tr:      LpdfLayout.tr,
    td:      LpdfLayout.td,
    text:    LpdfLayout.text,
    code:    LpdfLayout.code,
    span:    LpdfLayout.span,
    codeSpan: LpdfLayout.codeSpan,
    fn:      LpdfLayout.fn,
    divider: LpdfLayout.divider,
    img:     LpdfLayout.img,
    shape:   LpdfLayout.shape,
    barcode: LpdfLayout.barcode,
    chart:   LpdfChart.chart,
    region:  LpdfLayout.region,
    field:   LpdfLayout.field,
    bookmark: LpdfLayout.bookmark,

    // ── Layers ────────────────────────────────────────────────────────────────
    layer:   LpdfCanvas.layer,
    rect:    LpdfCanvas.rect,
    line:    LpdfCanvas.line,
    ellipse: LpdfCanvas.ellipse,
    circle:  LpdfCanvas.circle,
    path:    LpdfCanvas.path,
    textAt:  LpdfCanvas.textAt,
    imgAt:   LpdfCanvas.imgAt,
    barcodeAt: LpdfCanvas.barcodeAt,
});
