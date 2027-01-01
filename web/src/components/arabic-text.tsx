export type ArabicTextProps = {
  /** Shown exactly as stored: words are only wrapped, never re-spaced. */
  readonly text: string;
  /** Positions of words to light up. */
  readonly litWords?: ReadonlySet<number> | undefined;
  /** Why they are lit: being read now, or already known to the child. */
  readonly tone?: "dibaca" | "dikenal";
  /** A button may only hold a span. */
  readonly as?: "p" | "span";
  readonly className?: string;
};

/** Long doa step down one size so a whole part still fits a small phone. */
export function isLongArabic(text: string): boolean {
  return text.length > 34;
}

export function ArabicText({ text, litWords, tone = "dibaca", as: Tag = "p", className = "" }: ArabicTextProps) {
  let position = -1;
  return (
    <Tag className={`arabic${isLongArabic(text) ? " is-long" : ""}${className ? ` ${className}` : ""}`} dir="rtl" lang="ar">
      {text.split(/(\s+)/u).map((piece, index) => {
        if (!piece.trim()) {
          return piece;
        }
        position += 1;
        const isLit = litWords?.has(position) ?? false;
        return (
          <span className={`arabic-word${isLit ? ` is-${tone}` : ""}`} key={index}>
            {piece}
          </span>
        );
      })}
    </Tag>
  );
}
