import Link from "next/link";

/**
 * Minimal, safe markdown renderer for admin-authored blog content.
 * Supports headings (##/###), unordered/ordered lists, bold and paragraphs.
 * Renders as React elements — no dangerouslySetInnerHTML.
 */
export function Markdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushList = (key: string) => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={key} className={list.ordered ? "list-decimal pl-5 space-y-1.5" : "list-disc pl-5 space-y-1.5"}>
        {list.items.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushList(`list-${idx}`);
      return;
    }
    if (line.startsWith("### ")) {
      flushList(`list-${idx}`);
      blocks.push(
        <h3 key={idx} className="mt-6 mb-2 text-lg font-bold text-ink-900">
          {line.slice(4)}
        </h3>,
      );
      return;
    }
    if (line.startsWith("## ")) {
      flushList(`list-${idx}`);
      blocks.push(
        <h2 key={idx} className="display mt-8 mb-3 text-2xl font-semibold text-ink-900">
          {line.slice(3)}
        </h2>,
      );
      return;
    }
    const ol = /^(\d+)\.\s+(.*)$/.exec(line);
    if (ol) {
      if (!list || !list.ordered) flushList(`list-${idx}`);
      if (!list) list = { ordered: true, items: [] };
      list.items.push(ol[2]);
      return;
    }
    const ul = /^[-*]\s+(.*)$/.exec(line);
    if (ul) {
      if (!list || list.ordered) flushList(`list-${idx}`);
      if (!list) list = { ordered: false, items: [] };
      list.items.push(ul[1]);
      return;
    }
    flushList(`list-${idx}`);
    blocks.push(
      <p key={idx} className="mb-4 text-[15px] leading-relaxed text-ink-600">
        {inline(line)}
      </p>,
    );
  });
  flushList("list-final");

  return <div className="prose-content">{blocks}</div>;
}

function inline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = link[2];
      const safe = href.startsWith("/") || href.startsWith("https://");
      if (!safe) return <span key={i}>{link[1]}</span>;
      return href.startsWith("/") ? (
        <Link key={i} href={href}>{link[1]}</Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer">{link[1]}</a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
