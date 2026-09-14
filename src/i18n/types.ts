import type en from './en';

/** Every valid UI string key, derived from the English source of truth. */
export type UIKey = keyof typeof en;

/**
 * The shape every locale file must satisfy. Annotating a locale with this type
 * makes a missing key a typecheck error, and an unknown key an excess-property
 * error.
 */
export type UIStrings = Record<UIKey, string>;
