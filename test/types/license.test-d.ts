// Type tests, checked by `tsc -p test/types` and run in `npm test`: the main entry exports the type its engine's
// `checkLicenseKey` returns, as the browser entry does. A `@ts-expect-error` line fails the check when the line under it
// compiles.
import { L, type LicenseCheck, type LicenseStatus } from '../../src';

const check: LicenseCheck = L.engine().checkLicenseKey('key');
const status: LicenseStatus = check.status;
const licensed: LicenseStatus = 'licensed';
const afterTerm: LicenseStatus = 'released_after_term';
const covers: string | undefined = check.covers;

// @ts-expect-error valid is not a license status
const unknown: LicenseStatus = 'valid';
