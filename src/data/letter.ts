/**
 * Editable personal birthday letter for SELAX: The Blue Heart Odyssey.
 * Replace the placeholder text below with your final letter at any time
 * without touching any envelope or animation code.
 *
 * Separate paragraphs with a blank line.
 */
export const BIRTHDAY_LETTER_TEXT = `My dearest Selax 🤍

Today is all about celebrating you and the wonderful person you are.

May your 21st year bring you happiness, confidence, beautiful opportunities and everything you dream of.

Keep shining and never stop believing in yourself. I hope you always remember how special you are and how much you deserve all the beautiful things life has to offer. No matter where life takes you or how far your dreams lead you, I hope you never lose the little things that make you you.

I'm genuinely wishing you a future filled with success, peace, endless smiles and countless reasons to be proud of yourself.

Stay the same beautiful soul, my forever favourite. 🫂`

export function getBirthdayLetterParagraphs(): string[] {
  return BIRTHDAY_LETTER_TEXT.trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
