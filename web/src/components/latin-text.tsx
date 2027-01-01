/** Keeps a word like "as-aluka" on one line, because half of it reads wrong. */
export function LatinText({ text }: { readonly text: string }) {
  return text
    .split(/(\s+)/u)
    .map((piece, index) => (piece.trim() ? <span className="latin-word" key={index}>{piece}</span> : piece));
}
