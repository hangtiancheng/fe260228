import { useMemo } from "react";
import { renderSafeMarkdown } from "../../shared/security";

export type MarkdownMessageProps = {
  readonly content: string;
};

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  const html = useMemo(() => renderSafeMarkdown(content), [content]);

  return (
    <div
      className="max-w-full overflow-x-auto wrap-anywhere text-foreground [&_a]:underline [&_ol]:list-inside [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_ul]:list-inside [&_ul]:list-disc"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
