export default function MathView({ text, html, className }: { text: string; html?: boolean; className?: string }) {
  return html ? <span className={className} dangerouslySetInnerHTML={{ __html: text }} /> : <span className={className}>{text}</span>;
}
export { MathView as MathJaxWrapper };
