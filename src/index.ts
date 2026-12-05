// ── Engine ────────────────────────────────────────────────────────────────────
export { PdfEngine, LpdfRenderError } from './engine';

// ── Shared types ──────────────────────────────────────────────────────────────
export type { RenderOptions, EngineOptions } from './_shared';
export type { LicenseCheck, LicenseStatus } from './license';
export type { StampAttr, StampOptions } from './stamp';
export type { PdfSource } from './pdf-source';
export type { MergeOptions } from './merge';
export type { SplitOptions } from './split';

// ── Constants for the schema's enumerations ───────────────────────────────────
export * from './constants';

// ── Document tree types ───────────────────────────────────────────────────────
export type {
    PdfDocument,
    LpdfSectionNode, LpdfSectionChild, LpdfLayoutBlock,
    DocumentTokens, TokenSlot, TokenRow, DocumentAssets, DocumentMeta, DocumentOutput,
    SectionAttr, DocumentAttr,
} from './kit';

// ── Attribute types, generated from the schema ────────────────────────────────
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

// ── Layout node types ─────────────────────────────────────────────────────────
export type {
    LpdfNode, LpdfContainerNode, LpdfListNode, LpdfLiNode, LpdfTextNode, LpdfCodeNode, LpdfSpanNode, LpdfCodeSpanNode, LpdfFnNode, LpdfDividerNode,
    LpdfImgNode, LpdfShapeNode, LpdfBarcodeNode, LpdfTableNode, LpdfTheadNode, LpdfTrNode,
    LpdfTdNode, LpdfRegionNode, LpdfFieldNode, LpdfBookmarkNode,
} from './layout';

// ── Markdown ──────────────────────────────────────────────────────────────────
export { LMarkdown } from './markdown';
export type {
    LpdfMarkdownNode, LpdfMarkdownStylesNode, LpdfMarkdownContentNode, LpdfMarkdownRuleNode,
} from './markdown';

// ── Charts ────────────────────────────────────────────────────────────────────
export { LChart } from './chart';
export type { LpdfChartNode, LpdfChartSeriesNode, LpdfChartCategoryNode, LpdfChartValueNode } from './chart';

// ── Factur-X / ZUGFeRD from the invoice XML ───────────────────────────────────
export { LCrossIndustryInvoice } from './cross-industry-invoice';
export type { InvoiceFormat, ExtractInvoiceDataOptions, GeneratePdfOptions } from './cross-industry-invoice';

// ── Layer types ───────────────────────────────────────────────────────────────
export { CanvasTransform } from './canvas';
export type {
    LpdfCanvasLayerNode, LpdfCanvasPrimitiveNode,
    LpdfCanvasRectNode, LpdfCanvasLineNode, LpdfCanvasEllipseNode, LpdfCanvasCircleNode,
    LpdfCanvasPathNode, LpdfCanvasTextAtNode, LpdfCanvasImgAtNode, LpdfCanvasBarcodeAtNode,
} from './canvas';

// ── Facade ────────────────────────────────────────────────────────────────────
export { L, NoAttr } from './L';

