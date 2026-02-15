// src/polyfills.ts
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
  // --- WHATWG Streams (ReadableStream/TransformStream) ---
  if (
    typeof (globalThis as any).ReadableStream === 'undefined' ||
    typeof (globalThis as any).TransformStream === 'undefined'
  ) {
    let loaded = false;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('web-streams-polyfill/polyfill');
      loaded = true;
    } catch {
      try {
        // Fallback path that Metro always sees

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('web-streams-polyfill/dist/polyfill');
        loaded = true;
      } catch {
        // Last-resort: ponyfill and assign to globals

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const streams = require('web-streams-polyfill/ponyfill/es2018');
        (globalThis as any).ReadableStream = streams.ReadableStream;
        (globalThis as any).TransformStream = streams.TransformStream;
        (globalThis as any).WritableStream = streams.WritableStream;
        loaded = true;
      }
    }
    if (!loaded) {
      // Extremely unlikely, but let's surface it loudly in dev
      console.error(
        '[polyfills] Failed to load web-streams-polyfill via all known paths.',
      );
    }
  }

  // --- TextEncoder/TextDecoder ---
  if (
    typeof (globalThis as any).TextDecoder !== 'function' ||
    typeof (globalThis as any).TextEncoder !== 'function'
  ) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { TextDecoder, TextEncoder } = require('text-encoding');
    (globalThis as any).TextDecoder = TextDecoder;
    (globalThis as any).TextEncoder = TextEncoder;
  }

  // --- structuredClone (usually present on Hermes/Expo 53) ---
  if (typeof globalThis.structuredClone !== 'function') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const sc = require('@ungap/structured-clone').default;
    (globalThis as any).structuredClone = sc;
  }
}
