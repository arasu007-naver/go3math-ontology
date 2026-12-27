export default function MathView({ text, html }: { text: string; html?: boolean; className?: string }) {
  return html ? <span dangerouslySetInnerHTML={{ __html: text }} /> : <span>{text}</span>;
}
