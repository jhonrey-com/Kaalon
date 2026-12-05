import { detectEdition } from './io';
import type { RuntimeEdition } from './types';

export interface EditionCapabilities {
  edition: RuntimeEdition;
  nativeDiskSync: boolean;
  osTerminal: boolean;
  localHostServer: boolean;
  maxPages: number;
  maxLogicStacks: number;
  advancedBackendScaffold: boolean;
  ultraKdfEncryption: boolean;
}

export function getEditionCapabilities(edition: RuntimeEdition = detectEdition()): EditionCapabilities {
  if (edition === 'desktop') {
    return {
      edition: 'desktop',
      nativeDiskSync: true,
      osTerminal: true,
      localHostServer: true,
      maxPages: Number.POSITIVE_INFINITY,
      maxLogicStacks: Number.POSITIVE_INFINITY,
      advancedBackendScaffold: true,
      ultraKdfEncryption: true,
    };
  }

  return {
    edition: 'web',
    nativeDiskSync: false,
    osTerminal: false,
    localHostServer: false,
    maxPages: 10,
    maxLogicStacks: 16,
    advancedBackendScaffold: false,
    ultraKdfEncryption: false,
  };
}
