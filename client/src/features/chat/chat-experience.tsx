import { AuthDialog } from "../auth-ui";
import { ErrorState, LoadingState } from "../../shared/ui";
import { Badge } from "../../shared/ui/components/badge";
import { ChatAuthGate } from "./chat-auth-gate";
import { ChatComposer } from "./chat-composer";
import { ChatMessageList } from "./chat-message-list";
import { ChatModeSidebar } from "./chat-mode-sidebar";
import { ChatStreamError } from "./chat-stream-error";
import { useChatExperience } from "./use-chat-experience";

export function ChatExperience() {
  const state = useChatExperience();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <Badge variant="secondary" className="mb-3 bg-primary/10 text-primary">
          Realtime chat
        </Badge>
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
          AI conversation studio
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Choose a role and practice English one message at a time.
        </p>
      </header>
      {state.error ? <ErrorState /> : null}
      {state.streamError && state.lastPayload ? (
        <ChatStreamError
          message={state.streamError}
          retry={() => {
            if (state.lastPayload) state.sendMessage(state.lastPayload, true);
          }}
        />
      ) : null}
      {!state.user ? (
        <ChatAuthGate openAuth={() => state.setIsAuthOpen(true)} />
      ) : null}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <ChatModeSidebar
          activeRole={state.activeRole}
          modes={state.modes}
          selectRole={state.setActiveRole}
        />
        <section className="flex flex-col gap-5">
          {state.isLoading ? (
            <LoadingState />
          ) : (
            <ChatMessageList
              isStreaming={state.isStreaming}
              messages={state.messages}
            />
          )}
          <ChatComposer
            key={state.user?.id}
            isDisabled={state.isLoading || !state.user || !state.activeRole}
            isStreaming={state.isStreaming}
            onSend={state.sendMessage}
          />
        </section>
      </div>
      <AuthDialog
        close={() => state.setIsAuthOpen(false)}
        isOpen={state.isAuthOpen}
      />
    </div>
  );
}
