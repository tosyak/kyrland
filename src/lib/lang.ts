/**
 * Which language a fragment of text is in, when it differs from the page.
 *
 * A screen reader picks its pronunciation rules from the nearest `lang`. Left
 * unmarked, "Кыргызча" inside an English page is read with English phonetics
 * and comes out as noise, and "Ысык-Көл" in a German page is worse. WCAG 3.1.2
 * asks for the language of every passage that differs from the document's.
 *
 * Marking every romanised Kyrgyz place name would be both wrong and useless —
 * "Song-Kul" is the English exonym, set in Latin script, and an English voice
 * saying it is the correct outcome. What genuinely needs marking is text in
 * another *script*, which is what this detects.
 *
 * The endonym table is exact. Everything else falls back to script detection,
 * where the only real decision is Kyrgyz against Russian: Kyrgyz Cyrillic adds
 * Ө, Ү and Ң to the Russian alphabet, and the Kyrgyz spellings on this site that
 * differ from their Russian forms contain at least one of them (Ысык-Көл,
 * Соң-Көл, Жыргалан). Names identical in both — Тамга, Ош — resolve to Russian,
 * which is right often enough and harmless when it is not, because the two
 * languages share the letters in question.
 */

/** Names languages call themselves, as they appear in our content. */
const ENDONYMS: Record<string, string> = {
  English: 'en',
  Русский: 'ru',
  Кыргызча: 'ky',
  Deutsch: 'de',
  Français: 'fr',
  Español: 'es',
  Türkçe: 'tr',
  日本語: 'ja',
};

/** Ө ө Ү ү Ң ң — in the Kyrgyz alphabet, not the Russian one. */
const KYRGYZ_ONLY = /[ӨөҮүҢң]/;
const CYRILLIC = /[Ѐ-ӿ]/;

/**
 * The BCP-47 tag for `text`, or `undefined` when it needs no marking — either
 * because it is in the page's own language or because it is Latin script, where
 * the page language is already the right answer.
 *
 * Pass `pageLocale` so a string that matches the page's own language is not
 * pointlessly marked up.
 */
export function langOf(text: string, pageLocale?: string): string | undefined {
  const trimmed = text.trim();
  const exact = ENDONYMS[trimmed];
  if (exact) return exact === pageLocale ? undefined : exact;
  if (!CYRILLIC.test(trimmed)) return undefined;
  const tag = KYRGYZ_ONLY.test(trimmed) ? 'ky' : 'ru';
  return tag === pageLocale ? undefined : tag;
}
