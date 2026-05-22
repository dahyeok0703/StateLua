"use client";

import { useMemo } from "react";

// 매우 가벼운 마크다운 렌더러 (헤딩/리스트/굵게/이탤릭/인용/구분선/코드/줄바꿈)
// 외부 의존성 없이 보고서 톤 출력에 충분.

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderInline(s: string) {
  let t = escapeHtml(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|\W)\*([^*\n]+)\*/g, "$1<em>$2</em>");
  return t;
}

export function Markdown({ text }: { text: string }) {
  const html = useMemo(() => {
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    const out: string[] = [];
    let inList = false;
    let inOl = false;
    let inQuote = false;

    const closeList = () => {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
    };
    const closeQuote = () => {
      if (inQuote) {
        out.push("</blockquote>");
        inQuote = false;
      }
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line.trim()) {
        closeList();
        closeQuote();
        continue;
      }
      if (line.startsWith("### ")) {
        closeList();
        closeQuote();
        out.push(`<h3>${renderInline(line.slice(4))}</h3>`);
        continue;
      }
      if (line.startsWith("## ")) {
        closeList();
        closeQuote();
        out.push(`<h2>${renderInline(line.slice(3))}</h2>`);
        continue;
      }
      if (line.startsWith("# ")) {
        closeList();
        closeQuote();
        out.push(`<h1>${renderInline(line.slice(2))}</h1>`);
        continue;
      }
      if (/^[-*] /.test(line)) {
        closeQuote();
        if (!inList) {
          out.push("<ul>");
          inList = true;
        }
        out.push(`<li>${renderInline(line.replace(/^[-*] /, ""))}</li>`);
        continue;
      }
      if (/^\d+\.\s/.test(line)) {
        closeQuote();
        if (!inOl) {
          out.push("<ol>");
          inOl = true;
        }
        out.push(`<li>${renderInline(line.replace(/^\d+\.\s/, ""))}</li>`);
        continue;
      }
      if (line.startsWith("> ")) {
        closeList();
        if (!inQuote) {
          out.push("<blockquote>");
          inQuote = true;
        }
        out.push(`<p>${renderInline(line.slice(2))}</p>`);
        continue;
      }
      if (line.trim() === "---") {
        closeList();
        closeQuote();
        out.push("<hr/>");
        continue;
      }
      closeList();
      closeQuote();
      out.push(`<p>${renderInline(line)}</p>`);
    }
    closeList();
    closeQuote();
    return out.join("\n");
  }, [text]);

  return <div className="prose-sim text-[14px] text-ink" dangerouslySetInnerHTML={{ __html: html }} />;
}
