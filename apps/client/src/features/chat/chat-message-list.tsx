import { AnimatePresence, motion } from "motion/react";
import type { ChatMessageList as ChatMessages } from "../../shared/api/chat-schema";
import { EmptyState } from "../../shared/ui";
import { Spinner } from "../../shared/ui/components/spinner";
import { MarkdownMessage } from "./markdown-message";

export type ChatMessageListProps = {
  readonly messages: ChatMessages;
};

export function ChatMessageList({ messages }: ChatMessageListProps) {
  if (messages.length === 0) return <EmptyState />;

  return (
    <div className="flex min-h-136 flex-col gap-5 overflow-y-auto rounded-xl border bg-card p-5">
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
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground">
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
                <div className="mr-auto w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-2 text-xs text-muted-foreground">
                  {message.reasoning}
                </div>
              ) : null}
              <div className="mr-auto w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-muted-foreground shadow-sm">
                {message.content ? (
                  <MarkdownMessage content={message.content} />
                ) : (
                  <Spinner className="size-4" />
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
