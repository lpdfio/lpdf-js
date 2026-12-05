// Split: an existing PDF cut into pieces, each a PDF made for printing, through the engine's worker.
// Run with: node --test test/split.test.mjs (after `npm run build`)

import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { LpdfRenderError, PdfEngine } from '../dist/index.js';

/** A PDF of `pages` pages, rendered by the engine, with an owner password and `allow` when it has one. */
async function pdf(pages = 1, output = '', options = {}) {
  const sections = Array.from({ length: pages }, (_, i) => `<section><layout><text>Page ${i + 1}</text></layout></section>`);
  return new PdfEngine().render(`<lpdf version="1"><document>${output}${sections.join('')}</document></lpdf>`, options);
}

/** How many pages a piece has: its page objects, which the split writes uncompressed. */
function pageCount(output) {
  return Buffer.from(output).toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g)?.length ?? 0;
}

/** A PDF of one empty page whose catalog holds a certifying signature, which is what makes a file signed. */
function certifiedPdf() {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /Perms << /DocMDP << /Type /Sig >> >> >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>',
  ];
  let text = '%PDF-1.7\n';
  let offsets = '';
  objects.forEach((body, i) => {
    offsets += `${String(text.length).padStart(10, '0')} 00000 n \n`;
    text += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = text.length;
  text += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets}`;
  text += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(text, 'latin1'));
}

describe('split', () => {
  it('returns a PDF for each page scope, in order, with the pages it names', async () => {
    const five = { name: 'five.pdf', pdf: await pdf(5) };
    const pieces = await new PdfEngine().split(five, ['1', '2-4', '5-last', 'odd']);
    assert.ok(pieces.every((piece) => piece instanceof Uint8Array));
    assert.ok(Buffer.from(pieces[0].subarray(0, 5)).equals(Buffer.from('%PDF-')));
    assert.deepEqual(pieces.map(pageCount), [1, 3, 1, 3]);
  });

  it('cuts a piece for each so many pages with splitEvery, the last one shorter', async () => {
    const five = { name: 'five.pdf', pdf: await pdf(5) };
    const engine = new PdfEngine();
    assert.deepEqual((await engine.splitEvery(five, 2)).map(pageCount), [2, 2, 1]);
    assert.deepEqual((await engine.splitEvery(five, 1)).map(pageCount), [1, 1, 1, 1, 1]);
  });

  it('rejects a page the PDF does not have with an error that names the file and the piece', async () => {
    const contract = { name: 'contract.pdf', pdf: await pdf(5) };
    await assert.rejects(
      () => new PdfEngine().split(contract, ['1-3', '4-9']),
      (e) => e instanceof LpdfRenderError && e.message === 'contract.pdf: piece 2 (4-9): the PDF has no page 9: it has 5 pages',
    );
  });

  it('refuses a file whose owner restricts printing or copying unless allowRestricted is set', async () => {
    const limited = { name: 'limited.pdf', pdf: await pdf(2, '<output encrypt="aes-256" allow="print"/>', { ownerPassword: 'owner' }) };
    const engine = new PdfEngine();
    await assert.rejects(
      () => engine.splitEvery(limited, 1),
      (e) => e instanceof LpdfRenderError
        && e.message === 'limited.pdf: the owner restricts printing or copying: set the allow-restricted option to split it anyway',
    );
    const pieces = await engine.splitEvery(limited, 1, { allowRestricted: true });
    assert.deepEqual(pieces.map(pageCount), [1, 1]);
    assert.ok(pieces.every((piece) => !Buffer.from(piece).toString('latin1').includes('/Encrypt')));
  });

  it('refuses a signed file unless allowSigned is set', async () => {
    const signed = { name: 'signed.pdf', pdf: certifiedPdf() };
    const engine = new PdfEngine();
    await assert.rejects(
      () => engine.split(signed, ['1']),
      (e) => e instanceof LpdfRenderError && e.message.startsWith('signed.pdf: the file is signed')
        && e.message.includes('set the allow-signed option to split it'),
    );
    assert.deepEqual((await engine.split(signed, ['1'], { allowSigned: true })).map(pageCount), [1]);
  });

  it('refuses an option the engine does not have, by name', async () => {
    const one = { name: 'one.pdf', pdf: await pdf() };
    await assert.rejects(
      () => new PdfEngine().split(one, ['1'], { doubleSided: true }),
      (e) => e instanceof LpdfRenderError && e.message === "the split has no option 'doubleSided'",
    );
  });

  it('rejects a count of pages that is not whole and 1 or more, naming the file', async () => {
    const one = { name: 'one.pdf', pdf: await pdf() };
    const engine = new PdfEngine();
    for (const pages of [0, -1, 2.5, Number.NaN]) {
      await assert.rejects(
        () => engine.splitEvery(one, pages),
        (e) => e instanceof LpdfRenderError && e.message === `one.pdf: a piece holds a whole number of pages, 1 or more, not ${pages}`,
      );
    }
    // More pages a piece than the file has, past what a 32-bit count holds, is one piece of all of it.
    assert.equal((await engine.splitEvery(one, 2 ** 32)).length, 1);
  });

  it('throws a TypeError for a source that is not a name and bytes, or pieces that are not a list', async () => {
    const engine = new PdfEngine();
    const good = await pdf();
    await assert.rejects(
      () => engine.split({ name: 'a.pdf', pdf: 'bytes' }, ['1']),
      (e) => e instanceof TypeError && e.message === "the source (a.pdf): pdf must be the PDF's bytes, a Uint8Array",
    );
    await assert.rejects(
      () => engine.splitEvery({ pdf: good }, 1),
      (e) => e instanceof TypeError && e.message.startsWith('the source: must be an object with a name'),
    );
    await assert.rejects(
      () => engine.split({ name: 'a.pdf', pdf: good }, '1-2'),
      (e) => e instanceof TypeError && e.message === 'the pieces must be a list of page scopes, such as "1", "2-4" or "last"',
    );
  });
});
