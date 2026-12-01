// The engine the browser entry loads by default: `initLpdf()` without a URL fetches the `lpdf_bg.wasm` the package
// ships, in dist/wasm beside dist/browser.js. Node's fetch reads no file URL, so the test answers the fetch from the
// package's files, and a path the package doesn't have is a 404, as a server answers it.
//
// Run with: node --test test/browser-engine.test.mjs
//
// Requires the adapter to be compiled first: npm run build

import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { it } from 'node:test';
import { fileURLToPath } from 'node:url';

it('initLpdf without a URL loads the engine the package ships', async () => {
    const fetched = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (input) => {
        const url = new URL(input instanceof Request ? input.url : String(input));
        fetched.push(url);
        const path = fileURLToPath(url);
        return existsSync(path) ? new Response(readFileSync(path)) : new Response(null, { status: 404, statusText: 'Not Found' });
    };
    try {
        const { initLpdf } = await import('../dist/browser.js');
        const lpdf = await initLpdf();
        assert.equal(fetched.length, 1, 'the engine is fetched once');
        // dist/ is what the package holds: the repo's wasm/ beside it is left out of the package.
        assert.equal(fetched[0].href, new URL('../dist/wasm/lpdf_bg.wasm', import.meta.url).href);
        assert.ok(existsSync(fileURLToPath(fetched[0])), `${fetched[0]} is built`);
        assert.equal(typeof lpdf.checkLicenseKey('').status, 'string', 'the engine answers');
    } finally {
        globalThis.fetch = realFetch;
    }
});
