import { useState } from "react";
import { AudioLines, Pause, Play } from "lucide-react";
import { Badge } from "@/shared/ui/components/badge";
import { Button } from "@/shared/ui/components/button";
import { Card, CardHeader } from "@/shared/ui/components/card";
import { useWordMarquee } from "./use-word-marquee";

export type WordMarqueeProps = {
  readonly eyebrow?: string;
  readonly title?: string;
};

const tones = {
  core: "bg-secondary text-primary",
  daily:
    "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
  advanced:
    "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300",
};

export function WordMarquee({
  eyebrow = "Live vocabulary stream",
  title,
}: WordMarqueeProps) {
  const words = useWordMarquee();
  const [paused, setPaused] = useState(false);
  const Control = paused ? Play : Pause;

  return (
    <section aria-label="English word marquee">
      <Card className="gap-4 overflow-hidden rounded-3xl pt-4 shadow-[0_6px_28px_rgba(26,93,77,0.045)] sm:gap-4 sm:pt-5">
        <CardHeader className="flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 text-base font-bold tracking-tight sm:text-lg">
            <AudioLines aria-hidden="true" className="size-6 text-primary" />
            {eyebrow}
          </h2>
          <Button
            variant="outline"
            size="icon"
            aria-label={
              paused ? "Play vocabulary stream" : "Pause vocabulary stream"
            }
            className="size-9 rounded-full motion-reduce:hidden max-sm:size-11"
            onClick={() => setPaused(!paused)}
          >
            <Control aria-hidden="true" className="size-4 fill-current" />
          </Button>
        </CardHeader>
        {title && <p className="px-6 text-muted-foreground">{title}</p>}
        <div className="overflow-hidden mask-x-from-90% motion-reduce:overflow-x-auto motion-reduce:mask-none">
          <div
            className="flex w-max animate-[word-marquee-left_50s_linear_infinite] data-[paused=true]:[animation-play-state:paused] motion-reduce:animate-none"
            data-paused={paused}
            style={{ animationDuration: Math.max(25, words.length * 5) + "s" }}
          >
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1}
                className="flex gap-3 pr-3 motion-reduce:aria-hidden:hidden"
              >
                {words.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border bg-background px-5 py-3.5"
                  >
                    <span className="text-lg font-bold tracking-tight">
                      {item.word}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {item.phonetic}
                    </span>
                    <Badge variant="secondary" className={tones[item.level]}>
                      {item.level}
                    </Badge>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
