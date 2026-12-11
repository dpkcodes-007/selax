/**
 * Editable personal birthday letter for SELAX: The Blue Heart Odyssey.
 * Replace the placeholder text below with your final letter at any time
 * without touching any envelope or animation code.
 *
 * Separate paragraphs with a blank line.
 */
export const BIRTHDAY_LETTER_TEXT = `My dearest Selax,

Today is all about celebrating you and the wonderful person you are.

May your 21st year bring you happiness, confidence, beautiful opportunities and everything you dream of.

Keep shining and never stop believing in yourself.

Happy 21st Birthday!`

export function getBirthdayLetterParagraphs(): string[] {
  return BIRTHDAY_LETTER_TEXT.trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
