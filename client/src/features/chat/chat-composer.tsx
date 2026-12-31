import { Brain, Mic, Pause, Search, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSpeechToText } from "../../shared/browser";
import { Button } from "../../shared/ui/components/button";
import { CardContent, CardFooter } from "../../shared/ui/components/card";
import { Textarea } from "../../shared/ui/components/textarea";

export type ChatComposerPayload = {
  readonly content: string;
  readonly deepThink: boolean;
  readonly webSearch: boolean;
};

export type ChatComposerProps = {
  readonly isDisabled: boolean;
  readonly isStreaming: boolean;
  readonly onSend: (payload: ChatComposerPayload) => void;
};

export function ChatComposer({
  isDisabled,
  isStreaming,
  onSend,
}: ChatComposerProps) {
  const [content, setContent] = useState("");
  const [deepThink, setDeepThink] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const speech = useSpeechToText({ continuous: true, lang: "en-US" });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (isDisabled || isStreaming || !trimmed) return;
    if (speech.isRecording) speech.stop();
    onSend({ content: trimmed, deepThink, webSearch });
    setContent("");
  };

  return (
    <form
      className="flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-xl"
      onSubmit={submit}
    >
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setDeepThink((value) => !value)}
            size="sm"
            type="button"
            variant={deepThink ? "default" : "outline"}
          >
            <Brain aria-hidden="true" />
            {deepThink ? "Deep think on" : "Deep think"}
          </Button>
          <Button
            onClick={() => setWebSearch((value) => !value)}
            size="sm"
            type="button"
            variant={webSearch ? "default" : "outline"}
          >
            <Search aria-hidden="true" />
            {webSearch ? "Web search on" : "Web search"}
          </Button>
          <Button
            disabled={isDisabled || isStreaming || !speech.isSupported}
            onClick={() => {
              if (speech.isRecording) {
                speech.stop();
              } else {
                speech.start((text) => setContent(text.slice(0, 16000)));
              }
            }}
            size="sm"
            type="button"
            variant={speech.isRecording ? "default" : "outline"}
          >
            {speech.isRecording ? (
              <Pause aria-hidden="true" />
            ) : (
              <Mic aria-hidden="true" />
            )}
            {speech.isSupported ? "Voice input" : "Speech unavailable"}
          </Button>
        </div>
        <Textarea
          maxLength={16000}
          aria-label="Message"
          className="max-h-[40dvh] min-h-24"
          disabled={isDisabled || isStreaming}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Ask for corrections, role-play, or vocabulary examples..."
          value={content}
        />
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          disabled={isDisabled || isStreaming || !content.trim()}
          type="submit"
        >
          <Send aria-hidden="true" />
          {isStreaming ? "Streaming..." : "Send"}
        </Button>
      </CardFooter>
    </form>
  );
}
