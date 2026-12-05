import { describe, expect, it } from 'vitest';
import { getEditionCapabilities } from '../src/core/edition';

describe('edition capabilities', () => {
  it('enables full desktop enterprise features and bounds web edition explicitly', () => {
    const desktop = getEditionCapabilities('desktop');
    expect(desktop.nativeDiskSync).toBe(true);
    expect(desktop.osTerminal).toBe(true);
    expect(desktop.localHostServer).toBe(true);
    expect(desktop.ultraKdfEncryption).toBe(true);
    expect(desktop.maxPages).toBe(Number.POSITIVE_INFINITY);

    const web = getEditionCapabilities('web');
    expect(web.nativeDiskSync).toBe(false);
    expect(web.osTerminal).toBe(false);
    expect(web.localHostServer).toBe(false);
    expect(web.ultraKdfEncryption).toBe(false);
    expect(web.maxPages).toBe(10);
    expect(web.maxLogicStacks).toBe(16);
  });
});
