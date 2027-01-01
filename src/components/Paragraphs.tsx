// Shows text with a paragraph for each block separated by a blank line
export default function Paragraphs({ text, className }: { text: string; className: string }) {
  return text.split(/\n{2,}/).map((paragraph, i) => (
    <p key={i} className={`${className} mb-5 last:mb-0`}>{paragraph}</p>
  ));
}
