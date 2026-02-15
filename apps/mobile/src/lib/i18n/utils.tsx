// i18n.ts (Expo-managed, SDK 54)

import type TranslateOptions from 'i18next';
import i18n from 'i18next';
import memoize from 'lodash.memoize';
import { useCallback } from 'react';
import { I18nManager, NativeModules, Platform } from 'react-native';

import { useSafeMMKVString } from '../platform/use-safe-mmkv-string';
import { storage } from '../storage';
import type { Language, resources } from './resources';
import type { RecursiveKeyOf } from './types';

type DefaultLocale = typeof resources.en.translation;
export type TxKeyPath = RecursiveKeyOf<DefaultLocale>;

export const LOCAL = 'local';

export const getLanguage = () => storage.getString(LOCAL);

const memoizedTranslate = memoize(
  (key: TxKeyPath, options = undefined) =>
    i18n.t(key, options) as unknown as string,
  (key: TxKeyPath, options: typeof TranslateOptions) =>
    options ? key + JSON.stringify(options) : key,
);

i18n.on('languageChanged', () => {
  const cache = memoizedTranslate.cache as Map<unknown, unknown> & {
    clear?: () => void;
  };
  if (typeof cache?.clear === 'function') {
    cache.clear();
  } else if (typeof (cache as any)?.delete === 'function') {
    // Fallback for memoize cache implementations without clear()
    for (const key of cache.keys()) {
      cache.delete(key);
    }
  }
});

export const translate = (key: TxKeyPath, options = undefined): string =>
  memoizedTranslate(key, options);

// --- Utility: check if a language is RTL ---
const isRTL = (lang: Language) => {
  // Add more RTL languages here if needed
  return lang === 'ar';
};

// --- Helper: robust reload across Expo/dev/web ---
const reloadApp = async (reason?: string) => {
  if (Platform.OS === 'web') {
    console.log('Reloading web:', reason ?? '');
    window.location.reload();
    return;
  }

  try {
    const Updates = await import('expo-updates');
    console.log('Attempting Updates.reloadAsync():', reason ?? '');
    await Updates.reloadAsync();
    return;
  } catch (e) {
    console.warn(
      'Updates.reloadAsync failed or unavailable, trying DevSettings.reload()',
      e,
    );
  }

  const devReload = (NativeModules as any)?.DevSettings?.reload;
  if (typeof devReload === 'function') {
    console.log('Reloading via DevSettings.reload():', reason ?? '');
    devReload();
    return;
  }

  console.warn('No reload mechanism available on this build.');
};

// --- Change language with conditional reload ---
export const changeLanguage = async (lang: Language) => {
  const desiredRTL = isRTL(lang);

  // Change i18n strings immediately (components re-render automatically)
  await i18n.changeLanguage(lang);

  // Only reload if switching across LTR <-> RTL
  if (I18nManager.isRTL !== desiredRTL) {
    I18nManager.allowRTL(desiredRTL);
    I18nManager.forceRTL(desiredRTL);
    I18nManager.swapLeftAndRightInRTL(desiredRTL);
    await reloadApp('Layout direction changed (LTR <-> RTL)');
  }
};

// --- Hook for language persistence with MMKV ---
export const useSelectedLanguage = () => {
  const [language, setLang] = useSafeMMKVString(LOCAL);

  const setLanguage = useCallback(
    async (lang: Language) => {
      setLang(lang);
      if (lang) {
        await changeLanguage(lang);
      }
    },
    [setLang],
  );

  return { language: language as Language, setLanguage };
};
