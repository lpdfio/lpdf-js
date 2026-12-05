import type { RenderJob } from './render-job';

/**
 * What a job runs, as an error about it names it: a render, a stamp, a merge, a split, or the reading of an invoice
 * before the render of `generatePdf`.
 */
export function workOf(document: RenderJob['document']): string {
    if ('invoiceXml' in document) return 'reading of the invoice';
    if ('stamps' in document) return 'stamp';
    if ('sources' in document) return 'merge';
    if ('split' in document) return 'split';
    return 'render';
}

/**
 * What a call that crashes the engine rejects with, the same in every SDK of Lpdf: a stamp, a merge or a split names
 * itself and asks for its PDFs, and any other call is a render, which asks for the document.
 */
export function engineCrashed(work: string): string {
    const [what, files] = work === 'stamp' || work === 'split' ? [work, 'the PDF']
        : work === 'merge' ? [work, 'the PDFs']
        : ['render', 'the document'];
    return `The engine crashed during the ${what}. This is a bug in Lpdf, or the ${what} ran out of memory before its `
        + `cap stopped it: please report it with ${files} at https://github.com/lpdfio/lpdf/issues.`;
}

/** What a render that crashes the engine rejects with, the same in every SDK of Lpdf. */
export const ENGINE_CRASHED = engineCrashed('render');

/**
 * Thrown when the engine refuses a document, a stamp, an invoice or the file of a merge or a split, saying what to
 * change; a render, a stamp, a merge, a split or the reading of an invoice runs past its timeout or its memory cap; or
 * the engine crashes.
 */
export class LpdfRenderError extends Error {
    /** For an engine that crashed, the error the engine itself gave, such as `RuntimeError: unreachable`. */
    readonly cause?: string;

    constructor(message: string, cause?: string) {
        super(message);
        this.name = 'LpdfRenderError';
        if (cause !== undefined) this.cause = cause;
    }
}
