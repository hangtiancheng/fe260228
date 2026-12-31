import { AnimatePresence, motion } from "motion/react";
import type { ChatMessageList as ChatMessages } from "../../shared/api/chat-schema";
import { EmptyState } from "../../shared/ui";
import { Spinner } from "../../shared/ui/components/spinner";
import { MarkdownMessage } from "./markdown-message";

export type ChatMessageListProps = {
  readonly messages: ChatMessages;
  readonly isStreaming?: boolean;
};

export function ChatMessageList({
  messages,
  isStreaming,
}: ChatMessageListProps) {
  if (messages.length === 0) return <EmptyState />;

  return (
    <div className="flex min-h-48 flex-col gap-5 overflow-y-auto rounded-xl border bg-card p-3 sm:min-h-96 sm:p-5">
      <AnimatePresence>
        {messages.map((message, index) => {
          const key = `${message.role}-${index}`;
          if (message.role === "human") {
            return (
              <motion.div
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="flex justify-end"
                exit={{ opacity: 0 }}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                key={key}
                layout
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <div className="ml-auto w-fit max-w-[95%] rounded-2xl rounded-br-sm bg-action px-4 py-3 wrap-anywhere text-primary-foreground sm:max-w-[85%]">
                  {message.content}
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex flex-col items-start gap-1"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              key={key}
              layout
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <span className="px-1 text-xs text-muted-foreground">
                fe260228
              </span>
              {message.reasoning ? (
                <div className="mr-auto w-fit max-w-[95%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-2 text-xs wrap-anywhere text-muted-foreground sm:max-w-[85%]">
                  {message.reasoning}
                </div>
              ) : null}
              <div className="mr-auto w-fit max-w-[95%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3 wrap-anywhere text-muted-foreground shadow-sm sm:max-w-[85%]">
                {message.content ? (
                  <MarkdownMessage content={message.content} />
                ) : isStreaming && index === messages.length - 1 ? (
                  <Spinner className="size-4" />
                ) : (
                  <span>Response interrupted.</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
