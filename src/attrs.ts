// Generated from lpdf.xsd by scripts/gen-sdk-api.mjs.
// Do not edit: change the schema and run `make gen-sdk-api`.

import type { Align, Anchor, BarcodeType, BoxAlign, BoxJustify, BuiltinFont, CaptureMode, CellVAlign, ChartDirection, ChartLegend, ChartType, DividerDirection, FieldType, FileRelationship, FillRule, GradientType, LineCap, ListBullet, ListFormat, ListType, Ocg, Paginate, Pdf417EcLevel, Pin, QrEcLevel, RowKeep, RulingOrigin, ShapeType, TextAlign, TextRole } from './constants';

/**
 * Places children top to bottom, each at the full width, with gap between them. Can split across
 * pages between children.
 */
export interface ColumnAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  align?: BoxAlign;
  justify?: BoxJustify;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * true lays out the texts that the text with data-source repeats one page at a time, straight
   * from the data, for logs and lists of tens of thousands of lines and more. The pages are the
   * ones the same column would have without bulk, but where a page would end inside a text of four
   * lines or more: without bulk the text splits there, and with bulk it moves whole to the next
   * page. The column holds texts only, and they follow rules: a text holds plain words with no
   * span, link, bookmark, footnote or reference, sets no widows or orphans and has no data-source
   * inside it, and a text without max-lines holds one line and ends in an ellipsis. The column sits
   * directly in the layout, has no data-source of its own and one text with it, has no height, and
   * neither it nor anything in it has paginate. Its document has no table of contents, no reference
   * to a bookmark, no pdfua and no pdfa of level a, and its section's columns are not balanced.
   * Breaking a rule is an error that names it. Default false.
   */
  bulk?: boolean;
}

/**
 * Children side by side, continuing on the next line when they run out of width. A child with width
 * set to fill takes what its line leaves; justify set to between puts a line's first child at the
 * left edge, its last at the right and the others evenly between. Splits across pages between
 * lines.
 */
export interface RowAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  align?: BoxAlign;
  justify?: BoxJustify;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
}

/**
 * Fills a fixed number of equal columns from left to right, then starts a new row. A row never
 * splits across pages. For data with a header row, use table.
 */
export interface GridAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  colWidth?: string;
  cols?: number;
  /**
   * true lays out the cells that the child with data-source repeats one page at a time, straight
   * from the data, for sheets of tens of thousands of labels or cards and more. The pages are the
   * ones the same grid would have without bulk. The cells follow rules, and so do the grid's other
   * children: a cell is a text, or a column that holds texts, a text holds plain words with no
   * span, link, bookmark, footnote or reference, and sets no widows or orphans, a text without
   * max-lines holds one line and ends in an ellipsis, and nothing in a cell has data-source. A row
   * of cells never splits across pages. The grid sits directly in the layout, has no data-source of
   * its own and one child with it, has no height, and neither it nor anything in it has paginate.
   * Its document has no table of contents, no reference to a bookmark, no pdfua and no pdfa of
   * level a, and its section's columns are not balanced. Breaking a rule is an error that names it.
   * Default false.
   */
  bulk?: boolean;
}

/**
 * A list of items, each with a marker: a bullet drawn as a shape, or a number the engine gives. The
 * items go top to bottom with gap between them, each one a li, and a list nests inside an item. The
 * words of an item start indent from the list's left edge, at every level. A long item splits
 * across pages through the line the page ends in, and its marker stays with the first part.
 */
export interface ListAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /** bullet marks each item with a shape, number with a number. Default bullet. */
  type?: ListType;
  /**
   * How a number list writes its numbers: decimal (1, 2, 3), lower-alpha (a, b, c, then aa, ab),
   * upper-alpha (A, B, C), lower-roman (i, ii, iii) or upper-roman (I, II, III). A number that a
   * letter or a numeral can't write, below 1 or past 3999 for a numeral, is written in decimal.
   * Default decimal.
   */
  format?: ListFormat;
  /**
   * The number of a number list's first item, to continue a list that something cut in two. Default
   * 1.
   */
  start?: number;
  /**
   * Text before each number of a number list: prefix="(" and suffix=")" write (a). Default none.
   */
  prefix?: string;
  /**
   * Text after each number of a number list: suffix=")" writes a). Default a full stop, so a number
   * is written 1.
   */
  suffix?: string;
  /**
   * The shape that marks the items of a bullet list. Without it a list uses a disc, a list inside a
   * bullet list a circle, and one inside that a square, then the three again.
   */
  bullet?: ListBullet;
  /**
   * The width of the marker's column: the words of an item start this far from the list's left
   * edge, and a list inside an item starts there too. The marker is set at the right of its column,
   * so 9. and 10. end together, and a marker wider than the column is not made to fit. The same
   * length at every level. Default 24pt.
   */
  indent?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * true lays out the items that the li with data-source repeats one page at a time, straight from
   * the data, for logs and lists of tens of thousands of items and more. The pages are the ones the
   * same list would have without bulk, but where a page would end inside an item, between its texts
   * or inside a text of four lines or more: without bulk the item splits there, and with bulk it
   * moves whole to the next page. A number list numbers the items as it does without bulk. The list
   * has one level, and its items follow rules: an li holds texts only, a text holds plain words
   * with no span, link, bookmark, footnote or reference, and sets no widows or orphans, a text
   * without max-lines holds one line and ends in an ellipsis, and nothing in an item has
   * data-source. The list sits directly in the layout, has no data-source of its own and one li
   * with it, has no height, and neither it nor anything in it has paginate. Its document has no
   * table of contents, no reference to a bookmark, no pdfua and no pdfa of level a, and its
   * section's columns are not balanced. Breaking a rule is an error that names it. Default false.
   */
  bulk?: boolean;
}

/**
 * One item of a list: a box that holds what a layout holds, such as a text, an image, a table or
 * another list, and sits beside the item's marker. The words go in a text. data-source repeats the
 * item once for each entry of the data, and the numbers of a number list follow what is made. The
 * item's own box (padding, background, border) surrounds the marker and the content, and its gap
 * goes between its children: the gap of the list, unless the item sets one.
 */
export interface LiAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /**
   * Makes the item's marker a checkbox in place of the bullet or the number: an outline in the line
   * color, with a tick in the color of the item's words when this is true, and empty when it is
   * false. The words start where those of a bullet do, and an item of a number list still takes its
   * number. An item without it keeps its bullet or number. A task item of a Markdown, - [ ] or -
   * [x], is one.
   */
  checked?: boolean;
}

/**
 * A box around a single child, which it centres. Never splits across pages: if it does not fit, the
 * whole box moves to the next page.
 */
export interface FrameAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
}

/**
 * Attributes of the `link` element.
 */
export interface LinkAttr {
  /**
   * Where the link goes: a URL, or #id to jump to the bookmark with that id. In an entry of a table
   * of contents, # alone jumps to that entry's bookmark.
   */
  href: string;
  gap?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  height?: string;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `divider` element.
 */
export interface DividerAttr {
  direction?: DividerDirection;
  color?: string;
  thickness?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `span` element.
 */
export interface SpanAttr {
  font?: string;
  bold?: boolean;
  color?: string;
  /**
   * Makes the span a link: a URL, or #id to jump to the bookmark with that id. In an entry of a
   * table of contents, # alone jumps to that entry's bookmark.
   */
  href?: string;
  /**
   * Makes the span a cross-reference to the bookmark with this id: a link to it whose words say
   * where it is. In the span's words, {bookmark-page} prints the page the bookmark is on, as the
   * footer of that page prints it, and {bookmark-label} the bookmark's label, so "{bookmark-label},
   * on page {bookmark-page}" shows "clause 4, on page 12". An id that no bookmark has, another {…}
   * token in the words, and href beside it are errors. It works in a text, a footnote, a region, a
   * text-at and a code. The document is laid out again until each reference shows the page its
   * bookmark lands on, and a reference keeps room for the widest words it has shown, so a number
   * that got narrower can leave a small gap after it.
   */
  bookmarkRef?: string;
  underline?: boolean;
  strike?: boolean;
}

/**
 * A run of code inside a text: its words in Courier on a light tint, the tint drawn behind them. It
 * is the inline twin of code, and like a span it is not broken inside, so it goes to the next line
 * whole, and a run longer than a whole line breaks at the last character that fits, so nothing runs
 * past the box. White space in it collapses as in the text around it.
 */
export interface CodeSpanAttr {
  font?: string;
  color?: string;
  /** The tint drawn behind the run. Default #f3f4f6. */
  background?: string;
}

/**
 * An image. It is never stretched. With only a width or a height, the other follows the image's
 * proportions. With both, they are a maximum: the image takes the largest size that fits in them,
 * and its box becomes that size, which the parent's align places. To put images of different shapes
 * in slots of one size, wrap each in a frame of that size. With neither, the image has its natural
 * size.
 */
export interface ImgAttr {
  name: string;
  /**
   * What the image shows, which a screen reader reads in a tagged document, one with pdfua or a
   * pdfa of level a; alt="" marks it as decoration, which a reader skips. A PDF/UA document needs
   * it on every image of the layout; at PDF/A level a without pdfua, an image without it is
   * decoration. A document that is not tagged ignores it.
   */
  alt?: string;
  height?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
  paginate?: Paginate;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * A rectangle, a circle or an ellipse in the layout, for a status dot, a color swatch or a progress
 * bar. It takes its box in the flow as an image does, with no children, and is drawn centered in
 * that box, which the parent's align places. A rect and an ellipse need a width and a height, and a
 * circle an r. A shape with no fill and no stroke draws nothing, but keeps its box. A stroke is
 * centered on the edge of the box, so half of it lies outside. To put a shape at a place on the
 * page, use a rect, circle or ellipse in a layer.
 */
export interface ShapeAttr {
  type: ShapeType;
  /**
   * Width of a rect or an ellipse, a length or a name from the width row of the tokens. A circle
   * takes r instead.
   */
  width?: string;
  /**
   * Height of a rect or an ellipse, a length or a name from the height row of the tokens. A circle
   * takes r instead.
   */
  height?: string;
  /** Radius of a circle. Its box is the square of side 2r. */
  r?: string;
  /** Rounding of the corners of a rect. A circle and an ellipse are round already. */
  radius?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  strokeDash?: string;
  /** How opaque the shape is, from 0 to 1. Default 1. */
  opacity?: number;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * A barcode: a QR code, a Data Matrix, a GS1 Data Matrix or a PDF417, or a linear Code 128, Code
 * 39, EAN-13, EAN-8, UPC-A or GS1-128. It is never stretched. With only a width or a height, the
 * other follows the barcode's proportions. With both, they are a maximum: the barcode takes the
 * largest size that fits in them, and its box becomes that size, which the parent's align places.
 * To put barcodes in slots of one size, wrap each in a frame of that size.
 */
export interface BarcodeAttr {
  /**
   * The kind of barcode. qr, datamatrix, gs1-datamatrix and pdf417 are 2D codes; code128, code39,
   * ean13, ean8, upca and gs1-128 are linear ones. gs1-128 and gs1-datamatrix carry GS1 data,
   * written as (01)09501101530003(17)261231(10)AB12, and scanners read their fields as GS1. code39
   * takes the digits, the capitals A to Z, the space and - . $ / + % only; for other text use
   * code128. ean13, ean8 and upca take their digits without the check digit, which is added, or
   * with it, which is checked: 12 or 13 digits for ean13, 7 or 8 for ean8, 11 or 12 for upca. Data
   * a type cannot hold draws a gray box with a red border in its place.
   */
  type: BarcodeType;
  data: string;
  /**
   * Height of the whole barcode, a length or a name from the height row of the tokens, with the
   * digits of hrt inside it: they take the bottom 12pt and the bars the rest. A barcode is never
   * stretched. With only a height, the width follows the barcode's proportions. With both width and
   * height, they are a maximum: the barcode takes the largest size that fits in them, and its box
   * becomes that size. A QR code is square, so it takes the smaller of the two. Without rows and
   * columns, a datamatrix or gs1-datamatrix with one size is the smallest square that holds its
   * data, and a pdf417 takes the columns that make it closest to three times as wide as high.
   * Without a size, a code128, code39 or gs1-128 is as wide as its bars at 1pt per module and its
   * bars are 40pt high, an ean13 or upca is the standard symbol, 0.33mm per module and bars 22.85mm
   * high, and an ean8 0.33mm per module and bars 18.23mm high. The digits of hrt add 12pt to any of
   * these. A qr, datamatrix, gs1-datamatrix or pdf417 needs a size.
   */
  height?: string;
  /**
   * Error correction: how much of the code can be damaged and still scan. A qr takes L, M, Q or H,
   * from 7% to 30% of the code, and M without it. A pdf417 takes a level from 0 to 8, each one
   * doubling the codewords it adds, and without it the level the standard recommends for the length
   * of the data. The other types ignore it, and so does a qr a number and a pdf417 a letter.
   */
  ec?: QrEcLevel | Pdf417EcLevel;
  /**
   * Shows the data in digits or letters under the bars of a linear barcode: code128, code39, ean13,
   * ean8, upca and gs1-128, the last with its fields in parentheses. The text takes the bottom 12pt
   * of the barcode's height. The 2D types ignore it.
   */
  hrt?: boolean;
  /**
   * The rows of a pdf417 (3 to 90) or of a datamatrix or gs1-datamatrix (a height of the standard's
   * sizes, 8 to 144 modules). With columns, they fix the code's shape; alone, they narrow the
   * shapes the code chooses from. Data that needs more gets more: more rows for a pdf417, the next
   * size up for a Data Matrix. A pdf417 holds 928 codewords at most: rows times columns over 928 is
   * an error, and data that doesn't fit in 928 at the rows given draws a gray box with a red border
   * in its place. Without rows and columns, a code with both width and height takes the shape that
   * comes out largest in them, and one with only one of them the shape the height attribute
   * describes. The other types ignore it.
   */
  rows?: number;
  /**
   * The columns of a pdf417, in codewords (1 to 30), or of a datamatrix or gs1-datamatrix, in
   * modules (a width of the standard's sizes, 10 to 144). With rows, they fix the code's shape;
   * alone, they narrow the shapes the code chooses from. Data that needs more gets more: more
   * columns for a pdf417 once it has 90 rows, the next size up for a Data Matrix. A pdf417 holds
   * 928 codewords at most: rows times columns over 928 is an error, and data that doesn't fit in
   * 928 at the columns given draws a gray box with a red border in its place. The other types
   * ignore it.
   */
  columns?: number;
  /**
   * Adds the mod 43 check character to a code39, as HIBC health care labels ask. Without it there
   * is none, as most specs and scanners expect: a scanner not set to check one reads it as one more
   * character of the data. The other types ignore it.
   */
  check?: boolean;
  color?: string;
  background?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * What the barcode is for, which a screen reader reads in a tagged document, one with pdfua or a
   * pdfa of level a, in place of its data, which means nothing read aloud: "QR code to pay this
   * invoice". alt="" marks it as decoration. A PDF/UA document needs it on every barcode of the
   * layout; at PDF/A level a without pdfua, a barcode without it is decoration. A document that is
   * not tagged ignores it.
   */
  alt?: string;
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * A block of wrapping text. Use span children to style parts of it, and fn children for footnotes.
 * Splits across pages between lines.
 */
export interface TextAttr {
  fontSize?: string;
  font?: string;
  /**
   * Use the bold face of the font. It applies to the 14 built-in fonts: Helvetica becomes
   * Helvetica-Bold, Times-Roman becomes Times-Bold, Courier becomes Courier-Bold, and the oblique
   * and italic faces their bold forms. A custom font has no bold face to pick, so name one in font.
   */
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  /**
   * The distance between lines, as a factor of the font size: a number above 0, such as 1.5, or a
   * name from the line-height row of the tokens. Default 1.2, which is the token m.
   */
  lineHeight?: string | number;
  /**
   * The most lines drawn. Only whole lines are drawn, and the rest of the text is dropped. A text
   * in the layout has no cap by default and wraps at the width it has; the lines it drops take no
   * room, and a text that splits across pages keeps the cap across them. A text-at is one line by
   * default, and above 1 needs a width to wrap within.
   */
  maxLines?: number;
  /**
   * End the last line drawn in an ellipsis when max-lines drops text, shortened to fit the width.
   * Off by default: the text stops at the end of a line. A text-at also ends a line in one when it
   * is cut off at its width. A text in the layout without max-lines is never cut, so there it has
   * no effect.
   */
  ellipsis?: boolean;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * Makes the text a heading, h1 to h6, which a tagged document, one with pdfua or a pdfa of level
   * a, tags as one: a screen reader lists the headings and moves between them. A text without role
   * is a paragraph. A PDF/UA document's headings start at h1 and go down one level at a time. It
   * changes nothing a page shows: set the size and the weight as on any text. A document that is
   * not tagged ignores it.
   */
  role?: TextRole;
  /**
   * The fewest lines of the text that may stand alone at the top of the next page when it splits.
   * Default 2. If fewer would be left, lines move from the first page to the next; 1 turns the
   * protection off.
   */
  widows?: number;
  /**
   * The fewest lines of the text that may stand alone at the bottom of a page when it splits.
   * Default 2. If fewer would fit, the whole text moves to the next page; 1 turns the protection
   * off. When no split can keep both widows and orphans, even on an empty page, the text splits
   * where the lines fit.
   */
  orphans?: number;
  /**
   * Records the words of this text under a name as the pages are filled, so a text with capture-ref
   * in a header or a footer can show them. Put it on a heading in the flow. The page that holds the
   * text counts it, the words above it on that page included, and a text that splits across pages
   * is recorded on the page where it starts. A text cannot have both capture and capture-ref.
   */
  capture?: string;
  /**
   * Shows what was captured under this name, as of the page the text is drawn on, in place of words
   * of its own. Put it in a region. It takes the lines it may use, one unless max-lines says more,
   * whatever it shows, so a header or a footer does not grow with its value; a longer value is cut,
   * and ends in dots with ellipsis. On a page where nothing was captured it shows the latest value
   * of an earlier page of the section, and capture-fallback before any.
   */
  captureRef?: string;
  /**
   * Which of the texts captured under the name on this page the text shows: the first or the last.
   * Default last. Only for a text with capture-ref.
   */
  captureMode?: CaptureMode;
  /**
   * What the text shows until something has been captured in the section. Default: nothing. Only
   * for a text with capture-ref.
   */
  captureFallback?: string;
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Code, or any text whose spaces and lines matter, in a box. The text is kept as it is written:
 * every space, and a new line wherever one is written, except the line break after the start tag
 * and the indent of the line the end tag stands on. A line longer than the box wraps at a space,
 * and a word with none breaks at the last character that fits, so nothing is cut off. A tab fills
 * to the next multiple of tab-size columns. The box fills the width and grows with its lines, in
 * Courier on a light tint with padding m unless font, background and padding say otherwise. It
 * holds text and span children, which color or style parts of it. It splits across pages between
 * lines, and each part is drawn in its own box. A code element is a column around one text, so the
 * text takes its font, size and color from font, font-size and color.
 */
export interface CodeAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * How many columns a tab fills to: it moves the next character to the next multiple of this many
   * characters from the start of the line. Default 4.
   */
  tabSize?: number;
  /**
   * The distance between lines, as a factor of the font size: a number above 0, such as 1.5, or a
   * name from the line-height row of the tokens. Default 1.2, which is the token m.
   */
  lineHeight?: string | number;
  /**
   * The fewest lines of the code that may stand alone at the top of the next page when it splits.
   * Default 2. If fewer would be left, lines move from the first page to the next; 1 turns the
   * protection off.
   */
  widows?: number;
  /**
   * The fewest lines of the code that may stand alone at the bottom of a page when it splits.
   * Default 2. If fewer would fit, the whole code moves to the next page; 1 turns the protection
   * off.
   */
  orphans?: number;
}

/**
 * Attributes of the `td` element.
 */
export interface TdAttr {
  font?: string;
  fontSize?: string;
  /**
   * The color of the text inside the box. A text that sets no color of its own takes the nearest
   * box's, and the text token when no box sets one. A divider or a barcode in the box keeps its own
   * color.
   */
  color?: string;
  gap?: string;
  /**
   * Space between the edge of the box and its content, written like CSS: one value for all sides,
   * two for top-bottom and left-right, three for top, left-right and bottom, four for top, right,
   * bottom and left. Each value is a length or a name from the space row of the tokens, and they
   * can be mixed: 0pt 0pt 0pt m.
   */
  padding?: string;
  /**
   * Height of the box. Leave it out to size to the content. A length, or a name from the height row
   * of the tokens, fixes it; fill takes what is left after its siblings (shared equally if several
   * use fill); full takes all the height available. Any of these stops the box splitting across
   * pages.
   */
  height?: string;
  background?: string;
  border?: string;
  radius?: string;
  /**
   * How opaque the box and everything in it is, from 0 to 1. The box is faded as one, so children
   * that overlap do not show through each other, and a box inside a faded box is faded further: 0.5
   * inside 0.5 is drawn at 0.25. A form field in the box is not faded. Default 1.
   */
  opacity?: number;
  /**
   * A hard-edged shadow: a copy of the box, moved right and down by the first two lengths (negative
   * is left and up) and filled with the color, drawn under the box with the same radius. An opacity
   * from 0 to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur.
   * The shadow takes no room in the layout, so it can run into the margin or a neighbor, and the
   * siblings after the box are drawn over it. A box with no background shows the shadow only
   * outside it. The box's own opacity fades the box and its shadow together.
   */
  shadow?: string;
  /**
   * Where the box falls in the page flow. no: never split the box, and move it whole to the next
   * page when it does not fit. break-before: start it on a new page. break-after: start the next
   * sibling on a new page. keep-next: keep it on one page with the sibling that follows, moving
   * both to the next page if that sibling would not fit and cannot start on this page: a table
   * splits after its header and a row, and a text after a few lines, and then it stays with that
   * first part. break-before, break-after and keep-next take effect on the children of layout; on a
   * box inside another box they are not applied. no applies at any depth.
   */
  paginate?: Paginate;
  debug?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
  /**
   * How many of the table's columns the cell spans. It is as wide as those columns and the gaps
   * between them, and the cells after it in the row start at the column after its last. A row whose
   * cells span more columns than the table's cols names is an error; a row with fewer leaves its
   * last columns empty. It changes widths only: row heights and page breaks work as before. Default
   * 1.
   */
  colspan?: number;
  /**
   * How many rows the cell spans, its own included. It is as tall as those rows and the gaps
   * between them, and the rows under it leave its columns out: their cells start at the first free
   * columns. If the cell's content is taller than the rows are together, the last of them grows by
   * the difference. A row with a cell too many for the free columns, and a span that runs past the
   * last row of the table, are errors; a thead is one row and takes no rowspan. The rows a cell
   * spans stay on one page: the group moves to the next page whole when it does not fit, and one
   * taller than a page is clipped at the page's end. Default 1.
   */
  rowspan?: number;
  align?: Align;
  valign?: CellVAlign;
}

/**
 * Attributes of the `thead` element.
 */
export interface TheadAttr {
  background?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `tr` element.
 */
export interface TrAttr {
  /**
   * with-next keeps the row on the same page as the row after it. A run of rows that each say
   * with-next, and the row that ends it, move to the next page together when a page break would
   * fall inside them. A run taller than a page breaks where its rows fit, as if it had no keep.
   * Rows are never split, and a header is never left alone at the bottom of a page, with or without
   * this.
   */
  keep?: RowKeep;
  background?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Rows and cells in columns whose widths are set by cols. The thead row repeats at the top of every
 * page, and rows move between pages whole.
 */
export interface TableAttr {
  /**
   * Column widths, separated by spaces, in fr, pt, mm, in or % units, or auto: for example 2fr 1fr
   * 120pt 20%, or 1fr 40mm. A number with no unit is a share, so 2 1 is 2fr 1fr; any other width is
   * an error. An auto column takes the width its cells need on one line, and the auto columns share
   * what the fixed columns (pt, mm, in and %) leave, in proportion to what they need. When they do
   * not fit, each keeps at least its longest word, and when not even those fit, the longest are cut
   * and a short column keeps its width. auto and fr cannot be in one table: use a length or % for
   * the fixed columns. For example auto 90pt 60pt.
   */
  cols: string;
  /**
   * A grid: a line around every cell, as thickness and color, for example 1pt #cccccc.
   */
  border?: string;
  /** The background of every other row below the header, or none. */
  stripe?: string;
  /**
   * The line under the header row, across the table, as thickness and color like border, or none:
   * for example xs line.
   */
  headBorder?: string;
  /**
   * The line under each row, across the table, as thickness and color like border, or none: for
   * example xs line-muted. Under the header row, head-border takes its place when it is set. A line
   * stops where a cell spans on into the next row.
   */
  rowBorder?: string;
  gap?: string;
  padding?: string;
  background?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  height?: string;
  paginate?: Paginate;
  debug?: boolean;
  /**
   * true lays out the rows that the tr with data-source repeats one page at a time, straight from
   * the data, for reports of tens of thousands of rows and more. The pages are the ones the same
   * table would have without bulk. The rows follow rules, and so do the thead and the other rows:
   * each td holds one text or none, a text holds plain words with no span, link, bookmark, footnote
   * or reference, and sets no widows or orphans, a text without max-lines holds one line and ends
   * in an ellipsis, a td has no rowspan, a row no keep, and nothing in a row has data-source. A row
   * never splits across pages. The table sits directly in the layout, has no data-source of its own
   * and one tr with it, sets its cols in fr, pt, mm, in or %, has no height, and neither it nor
   * anything in it has paginate. Its document has no table of contents, no reference to a bookmark,
   * no pdfua and no pdfa of level a, and its section's columns are not balanced. Breaking a rule is
   * an error that names it. Default false.
   */
  bulk?: boolean;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `field` element.
 */
export interface FieldAttr {
  type: FieldType;
  name: string;
  value?: string;
  label?: string;
  options?: string;
  group?: string;
  checked?: boolean;
  required?: boolean;
  readonly?: boolean;
  maxLen?: number;
  actionUrl?: string;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  height?: string;
  background?: string;
  border?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * An entry of the PDF's outline, the bookmark panel of a viewer, and a target for links with
 * href="#id" and for cross-references with bookmark-ref. It draws nothing and marks the element
 * that follows it, so it is never left at the bottom of a page apart from that element. Directly
 * inside a section, it marks the section's first page.
 */
export interface BookmarkAttr {
  /** The text of the entry, in the outline and in a table of contents. */
  label: string;
  /**
   * Depth in the outline, 1 to 6. Defaults to 1. An entry nests under the closest entry before it
   * with a lower level.
   */
  level?: number;
  /**
   * The name links use to jump here, as href="#id", and cross-references as bookmark-ref="id".
   * Leave it out to make it from the label: lowercase, with other characters than letters and
   * digits turned into hyphens, and -2, -3 added when an earlier bookmark has it. Two bookmarks may
   * not have the same id.
   */
  id?: string;
  /**
   * true leaves the bookmark out of the viewer's outline and out of the table of contents, for a
   * figure or a table: label="Table 3" ref-only="true". Links with href="#id" and cross-references
   * with bookmark-ref still reach it, and {bookmark-label} still shows its label. Defaults to
   * false.
   */
  refOnly?: boolean;
}

/**
 * Pins content to the top or bottom edge of pages, outside the normal flow, for headers and
 * footers. It reserves that space on every page it appears on. Only allowed directly inside layout.
 * Where it is written among the flow does not matter: pin chooses the edge, and regions on one edge
 * stack in the order written. With pin set to inset, it is a block at a spot inside the section's
 * columns instead, such as a picture or a box across two columns of a newsletter: top and height
 * place it, col and colspan say which columns it covers, and those columns flow around it, filling
 * above it and carrying on below it.
 */
export interface RegionAttr {
  /**
   * Which edge the region sticks to: top or bottom. inset places the region inside the columns,
   * where top, height, col and colspan say.
   */
  pin: Pin;
  /**
   * Which pages show the region: each, first, last, odd, even, or a range such as 2-last. odd and
   * even follow the number printed on the page, so in a section that starts on page 4 even shows on
   * its first page. first, last and ranges count the section's own pages, whatever their numbers.
   * Defaults to each. An inset on last goes on the last page of the flow filled without it; if it
   * then pushes text on to a new page, it stays where it is, one page before the end.
   */
  page?: string;
  debug?: boolean;
  /**
   * For pin set to inset: the column the inset starts in, counted from 1 at the left. Defaults to
   * 1. With colspan, it may not run past the section's columns. An error on any other pin.
   */
  col?: number;
  /**
   * For pin set to inset: how many columns the inset covers, from col. It is as wide as those
   * columns and the gaps between them. Defaults to 1. An error on any other pin.
   */
  colspan?: number;
  /**
   * For pin set to inset, and required with it: how far below the top of the columns the inset
   * starts, under the headers. An error on any other pin.
   */
  top?: string;
  /**
   * For pin set to inset, and required with it: how tall the inset is. Content taller than it is
   * clipped at its foot, and the inset is never cut across pages: one whose top and height reach
   * below the room the headers and footers leave, on a page it is on, is an error. Footnotes give
   * way to it. An error on any other pin.
   */
  height?: string;
}

/**
 * A chart drawn from numbers, written like a table: series are its columns, each category a row and
 * each value a cell, a value for each series in the series' order. A chart with one series needs no
 * series. It takes its box in the flow as an image does, never splits across pages, and moves whole
 * to the next page when it doesn't fit. The engine draws its axis, steps, gridlines, labels and
 * legend by fixed rules: the value axis of bars and areas starts at zero, and a line's fits its
 * values, from a round step under the lowest to one over the highest; the axis runs in round steps,
 * each 1, 2 or 5 times a power of ten, written in full; a negative value takes the axis below zero,
 * where a zero line is drawn; a label wider than its room wraps at spaces onto three lines at most,
 * and what still doesn't fit ends in an ellipsis, so a chart always renders. A line or an area
 * writes every 2nd, 3rd or 5th label where they don't all fit, and every point keeps its place. A
 * missing value breaks a line, an area and a sparkline, and counts as zero in a stacked area. A
 * sparkline draws no axis, labels or legend. A pie or a donut draws no axis either: a slice for
 * each category, clockwise from the top, as wide as its share of the whole, in the largest circle
 * the plot holds, and a legend at the right that lists each slice's label, color and share; a donut
 * has a hole, with a text of the author's in it, and a negative value, or values that add up to
 * zero, are refused. A chart is a leaf, with no padding, background or border: a column around it
 * gives them, and a text above it is its title.
 */
export interface ChartAttr {
  /**
   * The kind of chart. bar draws a bar for each value, side by side within a category, or stacked
   * with stacked="true". line draws a line through the values of each series, on an axis that fits
   * them. area draws a line filled down to zero, or with stacked="true" each series filled down to
   * the one under it. pie draws a slice for each category, as wide as its share of the whole, with
   * no axis. donut is a pie with a hole, which hole sizes and hole-text writes in. sparkline draws
   * one small line through the whole box, with no axis, labels or legend, for a table cell.
   */
  type: ChartType;
  /**
   * Height of the whole chart, a length or a name from the height row of the tokens. The axis, the
   * labels and the legend take room inside it and the width, and the plot gets the rest. The width
   * is fill unless it is set.
   */
  height: string;
  /**
   * Which way the bars run. vertical, the default, puts the categories along the bottom and the
   * value axis on the left; horizontal lists the categories down the left side, which suits long
   * labels, with the value axis along the bottom. Bars only: refused on any other kind.
   */
  direction?: ChartDirection;
  /**
   * Stacks the bars of a category on each other, in the order of the series, or the areas of the
   * series, each filled down to the one under it, so the axis runs to the largest total. A stacked
   * value can't be negative, and a missing one counts as zero. Default false: side by side, or
   * areas filled down to zero. Bars and areas only: refused on any other kind.
   */
  stacked?: boolean;
  /**
   * Width of the element. A length fixes it. fill, in a row, takes the width its line leaves after
   * the other children, shared equally if several on the line use fill, and never moves to the next
   * line; in a column it takes the full width.
   */
  width?: string;
  /**
   * Written before every number of the chart, the steps and the value labels: $ writes $41,200.
   * Bars, lines and areas only: refused on any other kind.
   */
  prefix?: string;
  /**
   * Written after every number of the chart: % writes 12%, and " ms" writes 12 ms. With values in
   * thousands, suffix="k" writes $412k. Bars, lines and areas only: refused on any other kind.
   */
  suffix?: string;
  /**
   * The decimals of the value labels, 0 to 6, and of the shares in the legend of a pie or a donut,
   * which are whole percents unless it says otherwise. Left out, a value is written with the
   * decimals it has. The steps of the axis take the decimals their size needs. Refused on a
   * sparkline, which writes no number.
   */
  decimals?: number;
  /**
   * A number the value axis reaches down to at least, which takes it below zero: min="-50". It only
   * widens the axis: a value below it still fits. On a line, whose axis fits its values, min="0"
   * brings the axis down to zero. A sparkline reaches it too, though it draws no axis. Refused on a
   * pie or a donut, whose slices are shares of a whole.
   */
  min?: number;
  /**
   * A number the value axis reaches at least: max="100" for percentages, or the same max on charts
   * meant to be compared side by side, such as the sparklines of a table. It only widens the axis:
   * a value above it still fits. Refused on a pie or a donut, whose slices are shares of a whole.
   */
  max?: number;
  /**
   * The character between the groups of three digits of a number, or empty for none. Default ,:
   * with decimal-mark="," and thousands-mark=".", 1234.5 is written 1.234,5; with a space, 1 234,5.
   * Bars, lines and areas only: refused on any other kind, as a share of a pie or a donut is 100 at
   * most.
   */
  thousandsMark?: string;
  /**
   * The character before the decimals of a number. Default ., and on a bar, a line or an area chart
   * it can't be the thousands-mark. Refused on a sparkline, which writes no number.
   */
  decimalMark?: string;
  /**
   * The space between the plot and the axis labels, and between them and the legend. Default s,
   * from the space row of the tokens. Refused on a sparkline, which has neither.
   */
  gap?: string;
  /**
   * The space between the bars of one category, side by side. Default a tenth of a bar. Bars only:
   * refused on any other kind.
   */
  barGap?: string;
  /**
   * The space between categories. Default a quarter of the room of a category. The bars take the
   * room the two gaps leave. Bars only: refused on any other kind.
   */
  categoryGap?: string;
  /**
   * Where the legend goes, which lists each series with its label and its color, or each slice of a
   * pie or a donut with its label, its color and its share of the whole, 22%: bottom, top, right,
   * or none. Default bottom with two series or more, and none with one; right for a pie or a donut.
   * Refused on a sparkline, which has none.
   */
  legend?: ChartLegend;
  /**
   * Writes each value at the end of its bar or over its point. A point lower than the points beside
   * it has its value under it, where its line doesn't run. The total of a stack goes at the end of
   * the stack or over its top. Default false. Bars, lines and areas only: refused on any other
   * kind.
   */
  valueLabels?: boolean;
  /**
   * The width of every line of a line, an area or a sparkline chart, a length such as 2pt: 1.5pt by
   * default, and 1pt for a sparkline. 0 draws no line, so an area is its fill alone. Every line
   * takes the same width: which line is the current one and which the comparison is told by the
   * series' color. Lines, areas and sparklines only: refused on any other kind.
   */
  strokeWidth?: string;
  /**
   * The hole of a donut as a share of its size, from 0.1 to 0.9: 0.8 is a thin ring and 0.5 a thick
   * one. Default 0.6. Donuts only: refused on any other kind.
   */
  hole?: number;
  /**
   * A text in the middle of a donut's hole, as it should read: a total, $11,100, or a share, 72%.
   * The engine adds nothing up. Too wide for the hole, it wraps at spaces, and what still doesn't
   * fit ends in an ellipsis. Donuts only: refused on any other kind.
   */
  holeText?: string;
  /**
   * The font of the chart's text, its labels, steps and legend. Default the font of the text around
   * it. Refused on a sparkline, which has no text.
   */
  font?: string;
  /**
   * The size of the chart's text, a length or a name from the text-size row of the tokens. Default
   * the size of the text around it. Refused on a sparkline, which has no text.
   */
  fontSize?: string;
  /**
   * The color of the chart's text, its labels, steps and legend, and of its zero line. Default the
   * color of the text around it. A sparkline, which has no text, draws its line in it, and without
   * it in the first color of the palette.
   */
  color?: string;
  /**
   * What the chart shows, which a screen reader reads in a tagged document, one with pdfua or a
   * pdfa of level a: "Revenue per month, highest in March". alt="" marks it as decoration. A PDF/UA
   * document needs it on every chart of the layout; at PDF/A level a without pdfua, a chart without
   * it is decoration. A document that is not tagged ignores it.
   */
  alt?: string;
}

/**
 * A series of a chart: one value in each category, in the order of the series. Left out, the chart
 * has one series. data-source repeats it for each item of a list, so the data can set how many
 * series there are. A chart holds 100 series at most, counted after the data is bound. A pie, a
 * donut and a sparkline have one series and take none.
 */
export interface ChartSeriesAttr {
  /** The series' entry in the legend. */
  label?: string;
  /**
   * The color of the series' bars, line or area, and its swatch in the legend. Without it, the
   * series takes the next color of a fixed palette of eight, which starts over past the eighth.
   */
  color?: string;
}

/**
 * A category of a chart: a bar for each series, or a stack of them, or a point on each line, or a
 * slice of a pie or a donut, with its label beside the axis, or in the legend of a pie or a donut.
 * It holds a value for each series of the chart, after the data is bound. data-source repeats it
 * for each item of a list. A chart holds 10,000 categories at most, counted after the data is
 * bound.
 */
export interface ChartCategoryAttr {
  /**
   * The category's label, under its bars or its point, or beside the bars with
   * direction="horizontal", or in the legend of a pie or a donut, before the slice's share. Refused
   * in a sparkline, which writes no label.
   */
  label?: string;
  /**
   * The color of the category's bar, in a bar chart of one series, where the series' color is the
   * default, or of its slice in a pie or a donut, where the default is the next color of the
   * palette. Refused on any other kind, and in a bar chart of two series or more, whose bars take
   * the colors of their series.
   */
  color?: string;
}

/**
 * Markdown as the content of a section, where a layout would go. It holds only Markdown: optional
 * markdown-styles, which say how each part of it looks, and one markdown-content, which holds the
 * text. The page, a header, a footer or a cover are not Markdown, so they stay in the XML: layers
 * paint a header and a footer in the margin, and a cover or a table of contents is a section of its
 * own. CommonMark with tables, strikethrough and footnotes, and a $ is text. Raw HTML is for an
 * HTML output, which a PDF is not, so a tag is left out and the words in it are kept: a block such
 * as a p or a div puts the words around it on lines of their own. Two tags are read: br breaks a
 * line, and img shows an image, at its width and height in pixels when it has them, which
 * Markdown's own image has no way to say. An image at a URL, in Markdown or in an img, is left out,
 * since an image must be an asset. A heading is a bookmark, so the table of contents and the
 * outline of the viewer fill themselves.
 */
export interface MarkdownAttr {
  /**
   * The space between the page edges and the Markdown: one value for all four sides, or two to four
   * in the order top, right, bottom, left. Defaults to 36pt. A layer draws a header or a footer in
   * it.
   */
  margin?: string;
  /** The font of the Markdown, which a rule can change. Defaults to the document's. */
  font?: string;
  /** The size of the text of the Markdown, which a rule can change. Defaults to 11pt. */
  fontSize?: string;
  /**
   * The color of the text of the Markdown, which a rule can change. Defaults to the text token.
   */
  color?: string;
  /**
   * The space between the blocks: headings, paragraphs, lists, code, quotes, tables and images.
   * Default none.
   */
  gap?: string;
  /**
   * How many levels of headings become bookmarks, for the outline of the viewer and the table of
   * contents: n keeps the levels 1 to n, 0 none. Default 6.
   */
  bookmarks?: number;
  debug?: boolean;
}

/**
 * How the parts of the Markdown look. A rule is named after the Markdown it styles and takes the
 * attributes of the element it becomes, so that h1 takes what a text takes. A rule here overrides
 * the same rule of the file that src names, which overrides the defaults: a style that is not set
 * stays what it was. Values are the tokens' (font-size="xxl", color="primary") or plain lengths and
 * colors, and fonts are names from assets. A built-in font needs no rule for italic and bold; an
 * embedded font names the faces: em font="body-italic", strong font="body-bold".
 */
export interface MarkdownStylesAttr {
  /**
   * A file of rules, whose root is a markdown-styles. The rules written here override its rules.
   * The engine reads no files: the SDK, the command line or the extension reads it, as it reads the
   * src of a font or an image.
   */
  src?: string;
}

/**
 * A heading of level 1, written # in Markdown.
 */
export interface MarkdownH1Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A heading of level 2, written ## in Markdown.
 */
export interface MarkdownH2Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A heading of level 3, written ### in Markdown.
 */
export interface MarkdownH3Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A heading of level 4, written #### in Markdown.
 */
export interface MarkdownH4Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A heading of level 5, written ##### in Markdown.
 */
export interface MarkdownH5Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A heading of level 6, written ###### in Markdown.
 */
export interface MarkdownH6Attr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * A paragraph, and the words of a list item, a quote and a footnote.
 */
export interface MarkdownPAttr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
}

/**
 * Code: the box of a fenced or indented block, and the run of inline code, which takes the font,
 * the color and the background. The language of a fence is ignored, since there is no highlighting
 * by language.
 */
export interface MarkdownCodeAttr {
  font?: string;
  fontSize?: string;
  color?: string;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
  tabSize?: number;
}

/**
 * A block quote, written > in Markdown: a bar beside its content. font, font-size, color,
 * line-height and align set the words; padding, background, border and radius the box around the
 * bar and the words; bar-color and bar-width the bar, a strip along the left of the box: bar-width
 * is a length or a name from the space row of the tokens.
 */
export interface MarkdownQuoteAttr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  lineHeight?: string | number;
  padding?: string;
  background?: string;
  border?: string;
  radius?: string;
  barColor?: string;
  barWidth?: string;
}

/**
 * An item of a bullet or a numbered list. indent is the width of the marker's column and bullet the
 * shape of a bullet list's marker, as on a list; gap goes between the blocks of an item.
 */
export interface MarkdownLiAttr {
  font?: string;
  fontSize?: string;
  color?: string;
  gap?: string;
  padding?: string;
  background?: string;
  border?: string;
  indent?: string;
  bullet?: ListBullet;
}

/**
 * A thematic break, written --- in Markdown: a divider. color is the color of the line and
 * thickness its thickness, a length or a name from the border row of the tokens.
 */
export interface MarkdownHrAttr {
  color?: string;
  thickness?: string;
}

/**
 * A link, written [text](url) in Markdown.
 */
export interface MarkdownAAttr {
  font?: string;
  color?: string;
  bold?: boolean;
  underline?: boolean;
}

/**
 * Strong text, written **text** in Markdown. Bold in a built-in font; an embedded font names its
 * bold face in font.
 */
export interface MarkdownStrongAttr {
  font?: string;
  color?: string;
  bold?: boolean;
}

/**
 * Emphasis, written *text* in Markdown. Italic in a built-in font; an embedded font names its
 * italic face in font.
 */
export interface MarkdownEmAttr {
  font?: string;
  color?: string;
}

/**
 * Struck-through text, written ~~text~~ in Markdown.
 */
export interface MarkdownDelAttr {
  font?: string;
  color?: string;
  strike?: boolean;
}

/**
 * A table. Its columns are sized by their content: a column takes the width its cells need on one
 * line, the room that is left is shared in proportion, and a name that does not fit breaks at the
 * edge of its cell. stripe is the color of every other row, or none; head-border is the line under
 * the header row and row-border the line under each of the other rows, as thickness and color like
 * border, or none. The default styles draw a line in line-muted under the header and under each
 * row, with no stripe.
 */
export interface MarkdownTableAttr {
  border?: string;
  stripe?: string;
  headBorder?: string;
  rowBorder?: string;
  gap?: string;
  padding?: string;
  background?: string;
}

/**
 * A cell of a table's header row.
 */
export interface MarkdownThAttr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  padding?: string;
  background?: string;
  border?: string;
}

/**
 * A cell of a table's other rows.
 */
export interface MarkdownTdAttr {
  font?: string;
  fontSize?: string;
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  padding?: string;
  background?: string;
  border?: string;
}

/**
 * Draws shapes, text, images and barcodes at exact positions on the page, independent of the
 * flowing layout: watermarks, stamps, page furniture. Coordinates start at the top left corner of
 * the whole page, not inside the layout's margin, and y grows downward. A layer before the
 * section's layout paints under it, and one after paints over it. It sets what applies to all of
 * its content: which pages it appears on, opacity, transform and clip, and the font, size and color
 * of its text. Layers cannot be nested.
 */
export interface LayerAttr {
  /**
   * Which pages of the section show the layer: each, first, last, odd, even, or a range such as
   * 2-last. odd and even follow the number printed on the page, so in a section that starts on page
   * 4 even shows on its first page. first, last and ranges count the section's own pages, whatever
   * their numbers. Defaults to each.
   */
  page?: string;
  /**
   * How opaque everything in the layer is, from 0 to 1. To fade one element, put it in a layer of
   * its own.
   */
  opacity?: number;
  transform?: string;
  /**
   * A rectangle that cuts off what the layer draws outside it: x y w h, in points from the top left
   * corner of the page.
   */
  clip?: string;
  /**
   * The font of the text-at in the layer that sets none of its own. Defaults to the font of the
   * document.
   */
  font?: string;
  /**
   * The size of the text-at in the layer that sets none of its own. Defaults to 11pt.
   */
  fontSize?: string;
  /**
   * The color of the text-at in the layer that sets none of its own. Defaults to the text token.
   */
  color?: string;
  /**
   * In a tagged document, one with pdfua or a pdfa of level a, what the layer shows, which a screen
   * reader reads as one figure at the layer's place in the document: a layer before the layout
   * before it, one after the layout after it. Without alt a layer is decoration, as a header is,
   * and a screen reader skips it with all its text: a watermark, a running title, a logo's letters.
   * A document that is not tagged ignores it.
   */
  alt?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `rect` element in a layer.
 */
export interface RectAttr {
  width: string;
  height: string;
  x?: string;
  y?: string;
  anchor?: Anchor;
  radius?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  strokeDash?: string;
  /**
   * A hard-edged shadow: a copy of the shape, moved right and down by the first two lengths
   * (negative is left and up) and filled with the color, drawn under the shape. An opacity from 0
   * to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur. A shape
   * with no fill shows the shadow only outside it.
   */
  shadow?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `circle` element in a layer.
 */
export interface CircleAttr {
  r: string;
  /**
   * Where the circle's box goes, the square of side 2r around it: its left edge, or with anchor, an
   * offset from that point of the page, where the box's matching point goes. The centre is r
   * further in.
   */
  x?: string;
  /**
   * Where the circle's box goes, the square of side 2r around it: its top edge, or with anchor, an
   * offset from that point of the page, where the box's matching point goes. The centre is r
   * further in.
   */
  y?: string;
  anchor?: Anchor;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  strokeDash?: string;
  /**
   * A hard-edged shadow: a copy of the shape, moved right and down by the first two lengths
   * (negative is left and up) and filled with the color, drawn under the shape. An opacity from 0
   * to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur. A shape
   * with no fill shows the shadow only outside it.
   */
  shadow?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `ellipse` element in a layer.
 */
export interface EllipseAttr {
  rx: string;
  ry: string;
  /**
   * Where the ellipse's box goes, 2rx wide and 2ry high around it: its left edge, or with anchor,
   * an offset from that point of the page, where the box's matching point goes. The centre is rx
   * further in.
   */
  x?: string;
  /**
   * Where the ellipse's box goes, 2rx wide and 2ry high around it: its top edge, or with anchor, an
   * offset from that point of the page, where the box's matching point goes. The centre is ry
   * further in.
   */
  y?: string;
  anchor?: Anchor;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  strokeDash?: string;
  /**
   * A hard-edged shadow: a copy of the shape, moved right and down by the first two lengths
   * (negative is left and up) and filled with the color, drawn under the shape. An opacity from 0
   * to 1 after the color fades the shadow alone: "2pt 3pt #000000 0.2". There is no blur. A shape
   * with no fill shows the shadow only outside it.
   */
  shadow?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `line` element in a layer.
 */
export interface LineAttr {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  stroke?: string;
  strokeWidth?: string;
  strokeDash?: string;
  lineCap?: LineCap;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Attributes of the `path` element in a layer.
 */
export interface PathAttr {
  d: string;
  fill?: string;
  stroke?: string;
  fillRule?: FillRule;
  strokeWidth?: string;
  strokeDash?: string;
  lineCap?: LineCap;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * Text at a fixed place on the page. It is the text of the layout, with the same defaults: the
 * document's font or Helvetica, 11pt and the text colour. It is one line unless told otherwise;
 * give width to cut it off at a width or to wrap it with max-lines. x and y place its box: the
 * top-left corner, or with anchor, an offset from that point of the page, where the box's matching
 * point goes. {page} in it prints the page's number and {pages} how many pages its run has, as its
 * section's page-start, page-format and page-prefix number them, and a text that comes from data
 * belongs in the layout, since a longer text loses its end here without a warning.
 */
export interface TextAtAttr {
  x?: string;
  y?: string;
  anchor?: Anchor;
  fontSize?: string;
  font?: string;
  /**
   * Use the bold face of the font. It applies to the 14 built-in fonts: Helvetica becomes
   * Helvetica-Bold, Times-Roman becomes Times-Bold, Courier becomes Courier-Bold, and the oblique
   * and italic faces their bold forms. A custom font has no bold face to pick, so name one in font.
   */
  bold?: boolean;
  color?: string;
  align?: TextAlign;
  /**
   * The distance between lines, as a factor of the font size: a number above 0, such as 1.5, or a
   * name from the line-height row of the tokens. Default 1.2, which is the token m.
   */
  lineHeight?: string | number;
  /**
   * The most lines drawn. Only whole lines are drawn, and the rest of the text is dropped. A text
   * in the layout has no cap by default and wraps at the width it has; the lines it drops take no
   * room, and a text that splits across pages keeps the cap across them. A text-at is one line by
   * default, and above 1 needs a width to wrap within.
   */
  maxLines?: number;
  /**
   * End the last line drawn in an ellipsis when max-lines drops text, shortened to fit the width.
   * Off by default: the text stops at the end of a line. A text-at also ends a line in one when it
   * is cut off at its width. A text in the layout without max-lines is never cut, so there it has
   * no effect.
   */
  ellipsis?: boolean;
  /**
   * Width of the box. Without it the text is one line of the width its characters need, and align
   * has no effect; a long text runs on past the edge of the page, which cuts it off, but stays in
   * the PDF. With it, a line past the width is cut off at it, or ends in an ellipsis with ellipsis,
   * and max-lines above 1 wraps the text within it.
   */
  width?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * An image at a fixed place on the page. It needs width or height, and the other follows the
 * image's proportions. With both, they are a maximum: the image takes the largest size that fits in
 * them, and its box becomes that size, so an anchor places the image itself. x and y place its box:
 * the top-left corner, or with anchor, an offset from that point of the page, where the box's
 * matching point goes.
 */
export interface ImgAtAttr {
  name: string;
  x?: string;
  y?: string;
  anchor?: Anchor;
  width?: string;
  height?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * A barcode at a fixed place on the page. It needs width or height, and the other follows the
 * barcode's proportions. With both, they are a maximum: the barcode takes the largest size that
 * fits in them, and its box becomes that size, so an anchor places the barcode itself. x and y
 * place its box: the top-left corner, or with anchor, an offset from that point of the page, where
 * the box's matching point goes.
 */
export interface BarcodeAtAttr {
  /**
   * The kind of barcode. qr, datamatrix, gs1-datamatrix and pdf417 are 2D codes; code128, code39,
   * ean13, ean8, upca and gs1-128 are linear ones. gs1-128 and gs1-datamatrix carry GS1 data,
   * written as (01)09501101530003(17)261231(10)AB12, and scanners read their fields as GS1. code39
   * takes the digits, the capitals A to Z, the space and - . $ / + % only; for other text use
   * code128. ean13, ean8 and upca take their digits without the check digit, which is added, or
   * with it, which is checked: 12 or 13 digits for ean13, 7 or 8 for ean8, 11 or 12 for upca. Data
   * a type cannot hold draws a gray box with a red border in its place.
   */
  type: BarcodeType;
  data: string;
  /**
   * Height of the whole barcode, with the digits of hrt inside it: they take the bottom 12pt and
   * the bars the rest. A barcode is never stretched. With only a height, the width follows the
   * barcode's proportions. With both width and height, they are a maximum: the barcode takes the
   * largest size that fits in them, and its box becomes that size. A QR code is square, so it takes
   * the smaller of the two. Without rows and columns, a datamatrix or gs1-datamatrix with one size
   * is the smallest square that holds its data, and a pdf417 takes the columns that make it closest
   * to three times as wide as high.
   */
  height?: string;
  /**
   * Error correction: how much of the code can be damaged and still scan. A qr takes L, M, Q or H,
   * from 7% to 30% of the code, and M without it. A pdf417 takes a level from 0 to 8, each one
   * doubling the codewords it adds, and without it the level the standard recommends for the length
   * of the data. The other types ignore it, and so does a qr a number and a pdf417 a letter.
   */
  ec?: QrEcLevel | Pdf417EcLevel;
  /**
   * Shows the data in digits or letters under the bars of a linear barcode: code128, code39, ean13,
   * ean8, upca and gs1-128, the last with its fields in parentheses. The text takes the bottom 12pt
   * of the barcode's height. The 2D types ignore it.
   */
  hrt?: boolean;
  /**
   * The rows of a pdf417 (3 to 90) or of a datamatrix or gs1-datamatrix (a height of the standard's
   * sizes, 8 to 144 modules). With columns, they fix the code's shape; alone, they narrow the
   * shapes the code chooses from. Data that needs more gets more: more rows for a pdf417, the next
   * size up for a Data Matrix. A pdf417 holds 928 codewords at most: rows times columns over 928 is
   * an error, and data that doesn't fit in 928 at the rows given draws a gray box with a red border
   * in its place. Without rows and columns, a code with both width and height takes the shape that
   * comes out largest in them, and one with only one of them the shape the height attribute
   * describes. The other types ignore it.
   */
  rows?: number;
  /**
   * The columns of a pdf417, in codewords (1 to 30), or of a datamatrix or gs1-datamatrix, in
   * modules (a width of the standard's sizes, 10 to 144). With rows, they fix the code's shape;
   * alone, they narrow the shapes the code chooses from. Data that needs more gets more: more
   * columns for a pdf417 once it has 90 rows, the next size up for a Data Matrix. A pdf417 holds
   * 928 codewords at most: rows times columns over 928 is an error, and data that doesn't fit in
   * 928 at the columns given draws a gray box with a red border in its place. The other types
   * ignore it.
   */
  columns?: number;
  /**
   * Adds the mod 43 check character to a code39, as HIBC health care labels ask. Without it there
   * is none, as most specs and scanners expect: a scanner not set to check one reads it as one more
   * character of the data. The other types ignore it.
   */
  check?: boolean;
  color?: string;
  background?: string;
  x?: string;
  y?: string;
  anchor?: Anchor;
  width?: string;
  /**
   * Puts the element, and everything in it, in an optional content group, which the viewer shows or
   * hides. print: printed, and not shown on screen. screen: shown on screen, and not printed. The
   * element keeps its room either way, so nothing moves. An element with a group inside an element
   * with another shows only where both show. Acrobat, Chrome and Firefox switch the groups; Preview
   * and Safari show everything, on screen and in print. Hidden content is still in the file, where
   * it can be selected and copied: it is not a way to keep anything secret. A link in print content
   * is drawn and does nothing, and a form field can't be in print content: use a frame with a
   * border for a box filled in by hand. With pdfa or pdfua on the output, everything shows. With
   * pdfx, the file is the print version: screen content stays in it, off, and a reader can turn it
   * on in a layers panel.
   */
  ocg?: Ocg;
}

/**
 * The flowing content of a section. Elements stack down the page, and a new page starts when one
 * runs out of room. Put headers and footers in a region, which sits outside the flow.
 */
export interface LayoutAttr {
  /**
   * The space between the page edges and the flowing content and its regions: one value for all
   * four sides, or two to four in the order top, right, bottom, left. Defaults to 36pt. Layers
   * ignore it and measure from the page edges.
   */
  margin?: string;
}

/**
 * Declares a font that text can be set in by name, with the font attribute. A built-in PDF font is
 * named by core; any other font is a file the SDK reads from src, or one loaded on the engine under
 * ref or, with no ref, under the font's own name.
 */
export interface FontAttr {
  /**
   * The name that the font attribute of a text uses to pick this font: lowercase letters, digits
   * and -, starting with a letter.
   */
  name: string;
  /** A built-in PDF font, which needs no file. */
  core?: BuiltinFont;
  /** The key the font was loaded under on the engine, when that is not its name. */
  ref?: string;
  /**
   * A path the SDK reads the font file from, when the font was not loaded on the engine.
   */
  src?: string;
}

/**
 * Declares an image that an img refers to by name. The SDK reads the file from src, or the image
 * was loaded on the engine under ref or, with no ref, under its own name.
 */
export interface ImageAttr {
  /**
   * The name that the name attribute of an img uses to pick this image: lowercase letters, digits
   * and -, starting with a letter.
   */
  name: string;
  /** The key the image was loaded under on the engine, when that is not its name. */
  ref?: string;
  /**
   * A path the SDK reads the image file from, when the image was not loaded on the engine.
   */
  src?: string;
}

/**
 * A file the PDF carries, under the name a reader shows. The SDK reads it from src, or it was
 * loaded on the engine under ref or, with no ref, under its own name. A file with no bytes is an
 * error, and so are two files with the same name.
 */
export interface FileAttr {
  /**
   * The name a reader shows the file under and saves it as, such as invoice.xml. Each file of the
   * document has a name of its own.
   */
  name: string;
  /** A path the SDK reads the file from, when the file was not loaded on the engine. */
  src?: string;
  /** The key the file was loaded under on the engine, when that is not its name. */
  ref?: string;
  /**
   * The type of the file, such as text/xml, application/pdf or text/csv. Defaults to
   * application/octet-stream, which says only that it is a file, and to text/xml for the invoice of
   * a Factur-X e-invoice.
   */
  mime?: string;
  /**
   * How the file relates to the document: source, data, alternative, supplement or unspecified, the
   * default. The invoice of a Factur-X e-invoice defaults to data for the MINIMUM and BASIC WL
   * profiles, and to alternative for the others, as the Factur-X spec asks.
   */
  relationship?: FileRelationship;
  /** A line about the file, which a reader shows beside its name. */
  description?: string;
}

/**
 * Declares an ICC color profile that the profile attribute of output names: the profile of the
 * printing press a PDF/X file is made for, which the printer gives out. The SDK reads the file from
 * src, or the profile was loaded on the engine under ref or, with no ref, under its own name. The
 * engine bundles no press profile.
 */
export interface ProfileAttr {
  /**
   * The name that the profile attribute of output uses to pick this profile: lowercase letters,
   * digits and -, starting with a letter.
   */
  name: string;
  /** The key the profile was loaded under on the engine, when that is not its name. */
  ref?: string;
  /**
   * A path the SDK reads the ICC profile from, when the profile was not loaded on the engine.
   */
  src?: string;
}

/**
 * A spot color: an ink of its own, such as a brand color, a varnish or a die-cut line, printed from
 * a plate of its own. Anything that takes a color takes its name, solid, or as a tint, a percentage
 * of the ink after a space: brand 30%.
 */
export interface SpotToken {
  /**
   * The name of the ink as the printer knows it, which names its plate, such as PANTONE 1665 C.
   * Each spot color has an ink of its own. Not All or None, which PDF keeps for every plate and no
   * plate, and not Cyan, Magenta, Yellow or Black, the process inks that cmyk() prints with.
   */
  ink: string;
  /**
   * The color that stands in for the ink where it is not printed as a plate of its own, on a screen
   * or a proof: hex, cmyk(), rgb() or hsl(), not a color token.
   */
  value: string;
  /**
   * Whether the ink prints on top of the inks under it, as a varnish or a die-cut line does,
   * instead of leaving them out where it sits. A screen doesn't show it, a press and an overprint
   * preview do. Defaults to false.
   */
  overprint?: boolean;
}

/**
 * One color of a gradient, at an offset along it.
 */
export interface GradientStop {
  /**
   * Where the color is reached along the gradient, from 0% (the start) to 100% (the end). Stops go
   * in increasing order.
   */
  offset: string;
  /**
   * The color at the stop: hex, cmyk(), rgb(), hsl(), a color token, or a spot color or a tint of
   * it. The stops of a gradient are all CMYK, all RGB, or all tints of one spot color.
   */
  color: string;
}

/**
 * A named blend of colors. A background or a fill uses it as gradient:name, and the blend spans the
 * box it fills. Give from and to for two colors, or stop children for more.
 */
export interface GradientToken {
  /**
   * linear runs along a line across the box. radial runs from the center out to the farthest
   * corner.
   */
  type: GradientType;
  /**
   * The first color: hex, cmyk(), rgb(), hsl(), a color token, or a spot color or a tint of it:
   * CMYK if to is and RGB if it is not, or the same spot color as to. Used with to, when there are
   * no stop children. For a radial gradient it is the center.
   */
  from?: string;
  /**
   * The last color: hex, cmyk(), rgb(), hsl(), a color token, or a spot color or a tint of it. Used
   * with from, when there are no stop children. For a radial gradient it is the edge.
   */
  to?: string;
  /**
   * The direction of a linear gradient, in degrees: 0 runs from the top to the bottom, 90 from the
   * left to the right, 180 from the bottom to the top. Default 0. A radial gradient has no
   * direction.
   */
  angle?: number;
  /**
   * The colors of the gradient, for more than two: each at an offset, in increasing order. Give
   * these, or from and to.
   */
  stops?: GradientStop[];
}

/**
 * One set of lines of a ruling, cut by a step or by a count in each direction: x for the lines that
 * run down the page, y for the lines that run across it. A direction with neither has no lines, so
 * step-y alone is ruled paper and step both is squared paper. A step and a count in the same
 * direction is an error. Each set is drawn after the one before it, so a heavier set paints over a
 * finer one.
 */
export interface RulingLines {
  /**
   * The distance between two lines in both directions, a length such as 5mm. step-x and step-y take
   * its place in their direction. A cell narrower than 2.5pt is an error.
   */
  step?: string;
  /**
   * The distance between two lines that run down the page, from left to right, a length such as
   * 10mm.
   */
  stepX?: string;
  /**
   * The distance between two lines that run across the page, from top to bottom, a length such as
   * 8mm: ruled paper.
   */
  stepY?: string;
  /**
   * Cuts the space into this many equal parts in both directions, from 1 to 100, so the lines land
   * on its edges whatever its size. count-x and count-y take its place in their direction. A part
   * narrower than 2.5pt is an error.
   */
  count?: number;
  /** Cuts the space into this many equal columns, from 1 to 100. */
  countX?: number;
  /** Cuts the space into this many equal rows, from 1 to 100. */
  countY?: number;
  /**
   * The color of the lines: hex, cmyk(), rgb(), hsl(), a color token, or a spot color or a tint of
   * it. Defaults to line-muted.
   */
  color?: string;
  /**
   * The thickness of the lines, a length or a name from the border row of the tokens. Defaults to
   * 0.4pt.
   */
  thickness?: string;
}

/**
 * Lines on every page of a section, for paper to write or draw on, or a grid to place things by:
 * ruled paper, squared paper, or a page cut into equal parts. A section names it with
 * ruling="name", and the lines are drawn under everything else on its pages, over the background.
 * They are decoration, which a screen reader skips.
 */
export interface RulingToken {
  /**
   * The space the lines fill and a count divides. page, the default, is the whole page up to its
   * trim edge. margin is the area inside the margin of the section's layout or markdown. A step
   * starts at its top left corner, and the lines stop at its edges.
   */
  origin?: RulingOrigin;
  /**
   * Whether the lines on the edges of that space are drawn: the first one, and the last one where a
   * step lands on the far edge. A count of 12 draws 13 lines with them and 11 without. Defaults to
   * true.
   */
  edges?: boolean;
  /**
   * Puts the lines in an optional content group, as ocg does on an element: print, printed and not
   * shown on screen, or screen, shown on screen and not printed, such as a grid to place things by.
   */
  ocg?: Ocg;
  /**
   * The sets of lines, at least one, drawn in this order: a later set paints over an earlier one.
   */
  lines: RulingLines[];
}
