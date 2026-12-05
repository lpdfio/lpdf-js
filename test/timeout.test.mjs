// The timeout: renders run on a worker kept warm, which is ended at a render's deadline and replaced for the next.
//
// A render that runs long comes from a copy of the built package whose engine module is a stand-in: the real engine,
// except that a document holding `<!-- spin N -->` makes the render spin for N seconds, or for ever with
// `<!-- spin forever -->`, and one holding `<!-- trap -->` or `<!-- overflow -->` traps, or runs out of stack as some
// browsers report it, after which free() throws as wasm-bindgen's does on an engine left borrowed. The read of an
// invoice holding `<!-- spin forever -->` spins too, and so do a split, a merge and a stamp of a PDF that is only
// `%spin forever`, which trap on one that is only `%trap`. The real engine renders the largest fixture in well under a
// second.
//
// Run with: node --test test/timeout.test.mjs
//
// Requires the adapter to be compiled first: npm run build

import { strict as assert } from 'node:assert';
import { execFile } from 'node:child_process';
import { cpSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { HAS_FIXTURES, compareOrUpdate, readFixture } from './snapshot_helper.mjs';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

const STAND_IN = `
const real = require('./lpdf-real.js');

/** Spins for ever on a PDF that is only \`%spin forever\`, and traps on one that is only \`%trap\`. */
function actOn(engine, pdf) {
    const mark = Buffer.from(pdf).toString('latin1');
    if (mark === '%trap') {
        engine.trapped = true;
        throw new WebAssembly.RuntimeError('unreachable');
    }
    if (mark !== '%spin forever') return;
    for (;;) { /* spin */ }
}

class LpdfEngine extends real.LpdfEngine {
    render_pdf(xml, ...rest) {
        if (xml.includes('<!-- trap -->')) {
            this.trapped = true;
            throw new WebAssembly.RuntimeError('memory access out of bounds');
        }
        if (xml.includes('<!-- overflow -->')) {
            this.trapped = true;
            throw new RangeError('Maximum call stack size exceeded.');
        }
        const spin = /<!-- spin (\\d+|forever) -->/.exec(xml);
        if (!spin) return super.render_pdf(xml, ...rest);
        const until = spin[1] === 'forever' ? Infinity : Date.now() + Number(spin[1]) * 1000;
        while (Date.now() < until) { /* spin */ }
        return new TextEncoder().encode('%PDF-');
    }

    extract_invoice_data(xml, map) {
        if (!Buffer.from(xml).toString('utf8').includes('<!-- spin forever -->')) return super.extract_invoice_data(xml, map);
        for (;;) { /* spin */ }
    }

    split(pdf, ...rest) {
        actOn(this, pdf);
        return super.split(pdf, ...rest);
    }

    split_every(pdf, ...rest) {
        actOn(this, pdf);
        return super.split_every(pdf, ...rest);
    }

    merge(pdfs, ...rest) {
        actOn(this, pdfs);
        return super.merge(pdfs, ...rest);
    }

    stamp(pdf, ...rest) {
        actOn(this, pdf);
        return super.stamp(pdf, ...rest);
    }

    free() {
        if (this.trapped) throw new Error('attempted to take ownership of Rust value while it was borrowed');
        super.free();
    }
}

module.exports = { ...real, LpdfEngine };
`;

/** A copy of the built package whose engine module is the stand-in. */
function standInPackage() {
    const folder = mkdtempSync(join(tmpdir(), 'lpdf-timeout-'));
    cpSync(DIST, folder, { recursive: true });
    renameSync(join(folder, 'wasm/lpdf.js'), join(folder, 'wasm/lpdf-real.js'));
    writeFileSync(join(folder, 'wasm/lpdf.js'), STAND_IN);
    return folder;
}

const PACKAGE = standInPackage();
after(() => rmSync(PACKAGE, { recursive: true, force: true }));

const require = createRequire(import.meta.url);
const { L, LCrossIndustryInvoice, LpdfRenderError } = require(join(PACKAGE, 'index.js'));
const { RenderQueue } = require(join(PACKAGE, 'render-queue.js'));

// The same in every SDK of Lpdf.
const ENGINE_CRASHED =
    'The engine crashed during the render. This is a bug in Lpdf, or the render ran out of memory before its cap '
    + 'stopped it: please report it with the document at https://github.com/lpdfio/lpdf/issues.';

function marked(mark) {
    return `<lpdf version="1"><!-- ${mark} --><document><section><layout><text>x</text></layout></section></document></lpdf>`;
}

function spinning(seconds) {
    return marked(`spin ${seconds}`);
}

async function timedRender(engine, xml) {
    const start = performance.now();
    try {
        const pdf = await engine.render(xml);
        return { seconds: (performance.now() - start) / 1000, pdf };
    } catch (error) {
        return { seconds: (performance.now() - start) / 1000, error };
    }
}

function renderFixture(engine, name) {
    return engine.render(readFixture(name), { skipEncryption: true });
}

describe('the timeout', () => {
    it('stops a render past its timeout with an error that names the limit', async () => {
        const { seconds, error } = await timedRender(L.engine({ timeout: 1 }), spinning('forever'));

        assert.ok(error instanceof LpdfRenderError);
        assert.equal(error.message, 'The render timed out after 1 second.');
        assert.ok(seconds >= 1 && seconds < 1.5, `stopped after ${seconds} s`);
    });

    it('stops the read of generatePdf past the engine\'s timeout with an error that names the reading', async () => {
        const invoiceXml = '<?xml version="1.0"?><!-- spin forever --><rsm:CrossIndustryInvoice/>';
        await assert.rejects(
            LCrossIndustryInvoice.generatePdf(L.engine({ timeout: 1 }), spinning('never reached'), { invoiceXml, createdOn: '2026-11-18' }),
            (e) => e instanceof LpdfRenderError && e.message === 'The reading of the invoice timed out after 1 second.',
        );
    });

    it('names the split, the merge and the stamp that run past the timeout', async () => {
        const engine = L.engine({ timeout: 1 });
        const pdf = new TextEncoder().encode('%spin forever');
        // The stand-in spins before the engine reads the image, so any bytes stand for one.
        const png = new Uint8Array([0x89]);
        const runs = [
            ['The split', () => engine.split({ name: 'long.pdf', pdf }, ['1'])],
            ['The split', () => engine.splitEvery({ name: 'long.pdf', pdf }, 1)],
            ['The merge', () => engine.merge([{ name: 'long.pdf', pdf }])],
            ['The stamp', () => engine.stamp(pdf, [{ image: png, page: '1', x: '0pt', y: '0pt', width: '1pt', height: '1pt' }])],
        ];
        for (const [work, run] of runs) {
            await assert.rejects(run, (e) => e instanceof LpdfRenderError && e.message === `${work} timed out after 1 second.`);
        }
    });

    it('lets a render run past the default with no limit at a timeout of 0', async () => {
        const { seconds, pdf, error } = await timedRender(L.engine({ timeout: 0 }), spinning(6));

        assert.equal(error, undefined);
        assert.equal(Buffer.from(pdf).toString('latin1'), '%PDF-');
        assert.ok(seconds >= 6, `rendered in ${seconds} s`);
    });

    it('stops a render after 5 seconds when the timeout is left out', async () => {
        const { seconds, error } = await timedRender(L.engine(), spinning('forever'));

        assert.equal(error.message, 'The render timed out after 5 seconds.');
        assert.ok(seconds >= 5 && seconds < 5.5, `stopped after ${seconds} s`);
    });

    it('refuses a negative timeout or one that is not a number of seconds', () => {
        assert.throws(() => L.engine({ timeout: -1 }), RangeError);
        assert.throws(() => L.engine({ timeout: Number.NaN }), RangeError);
    });

    it('renders the next document right on the same engine after a timeout', { skip: !HAS_FIXTURES }, async () => {
        const engine = L.engine({ timeout: 1 }).setLicenseKey('test-key');

        const { error } = await timedRender(engine, spinning('forever'));

        assert.equal(error.message, 'The render timed out after 1 second.');
        compareOrUpdate('bench_m', await renderFixture(engine, 'bench_m'));
    });

    it('starts the timeout of a queued render when it starts, not when it is queued', { skip: !HAS_FIXTURES }, async () => {
        const engine = L.engine({ timeout: 1 }).setLicenseKey('test-key');

        const [stopped, rendered] = await Promise.allSettled([
            engine.render(spinning('forever')),
            renderFixture(engine, 'bench_m'),
        ]);

        assert.equal(stopped.reason.message, 'The render timed out after 1 second.');
        compareOrUpdate('bench_m', rendered.value);
    });

    it('rejects with the crash message when the engine traps, its own error the cause, and renders right after it', { skip: !HAS_FIXTURES }, async () => {
        const engine = L.engine().setLicenseKey('test-key');

        await assert.rejects(engine.render(marked('trap')), {
            name: 'LpdfRenderError', message: ENGINE_CRASHED, cause: 'RuntimeError: memory access out of bounds',
        });
        compareOrUpdate('bench_m', await renderFixture(engine, 'bench_m'));
    });

    it('rejects with the crash message when the engine runs out of stack, and renders right after it', { skip: !HAS_FIXTURES }, async () => {
        const engine = L.engine({ timeout: 0 }).setLicenseKey('test-key');

        await assert.rejects(engine.render(marked('overflow')), {
            name: 'LpdfRenderError', message: ENGINE_CRASHED, cause: 'RangeError: Maximum call stack size exceeded.',
        });
        compareOrUpdate('bench_m', await renderFixture(engine, 'bench_m'));
    });

    it('names the split, the merge and the stamp that crash the engine, and asks for their PDFs', async () => {
        const engine = L.engine();
        const pdf = new TextEncoder().encode('%trap');
        // The stand-in traps before the engine reads the image, so any bytes stand for one.
        const stamp = { image: new Uint8Array([0x89]), page: '1', x: '0pt', y: '0pt', width: '1pt', height: '1pt' };
        const runs = [
            ['split', 'the PDF', () => engine.split({ name: 'bad.pdf', pdf }, ['1'])],
            ['split', 'the PDF', () => engine.splitEvery({ name: 'bad.pdf', pdf }, 1)],
            ['merge', 'the PDFs', () => engine.merge([{ name: 'bad.pdf', pdf }])],
            ['stamp', 'the PDF', () => engine.stamp(pdf, [stamp])],
        ];
        for (const [work, files, run] of runs) {
            const message = `The engine crashed during the ${work}. This is a bug in Lpdf, or the ${work} ran out of `
                + `memory before its cap stopped it: please report it with ${files} at `
                + 'https://github.com/lpdfio/lpdf/issues.';
            await assert.rejects(run, { name: 'LpdfRenderError', message, cause: 'RuntimeError: unreachable' });
        }
    });

    it('renders a fixture right with a timeout of 0', { skip: !HAS_FIXTURES }, async () => {
        const engine = L.engine({ timeout: 0 }).setLicenseKey('test-key');

        compareOrUpdate('bench_l', await renderFixture(engine, 'bench_l'));
    });
});

describe('the render queue', () => {
    const JOB = {};
    const PDF = new TextEncoder().encode('%PDF-');

    it('fails only the render whose worker could not start, and goes on with the next', async () => {
        let starts = 0;
        const queue = new RenderQueue(events => {
            starts += 1;
            if (starts === 1) throw new Error('blocked by the page\'s policy');
            return { post: () => setImmediate(() => events.replied({ bytes: PDF })), terminate: () => {} };
        });

        const [failed, rendered] = await Promise.allSettled([queue.render(JOB, 1), queue.render(JOB, 1)]);

        assert.ok(failed.reason instanceof LpdfRenderError);
        assert.equal(failed.reason.message, 'The render worker failed: blocked by the page\'s policy');
        assert.equal(rendered.value, PDF);
    });
});

describe('the worker', () => {
    // The script neither awaits the render nor ends the worker: the render must still finish and print, and the
    // process must end by itself after it.
    const SCRIPT = `
        const { L } = require(${JSON.stringify(join(DIST, 'index.js'))});
        L.engine().render('<lpdf version="1"><document><section><layout><text>x</text></layout></section></document></lpdf>')
            .then(pdf => console.log(Buffer.from(pdf.subarray(0, 5)).toString('latin1')));
    `;

    it('lets a script that renders end by itself once the render is done', async () => {
        const { stdout } = await promisify(execFile)(process.execPath, ['-e', SCRIPT], { timeout: 10_000 });

        assert.equal(stdout.trim(), '%PDF-');
    });
});
