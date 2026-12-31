import DOMPurify from "dompurify";
import { marked } from "marked";

export function renderSafeMarkdown(markdown: string): string {
  const html = marked.parse(markdown, { async: false });
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "img", "audio", "video", "source"],
    FORBID_ATTR: ["style"],
  });
}
