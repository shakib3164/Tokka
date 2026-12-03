import { describe, expect, it } from 'vitest';
import { TRANSLATIONS } from '../src/i18n/translations';

describe('Bangla & English translations', () => {
  it('provides matching non-empty keys for en and bn', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    const bnKeys = Object.keys(TRANSLATIONS.bn).sort();
    expect(bnKeys).toEqual(enKeys);

    expect(TRANSLATIONS.bn.brandTitle).toBe('টোক্কা');
    expect(Object.keys(TRANSLATIONS.bn.emotes)).toEqual(Object.keys(TRANSLATIONS.en.emotes));
    expect(Object.keys(TRANSLATIONS.bn.avatars)).toEqual(Object.keys(TRANSLATIONS.en.avatars));
  });
});
