import brandImage from "@/assets/brand.jpeg";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { Badge } from "@/shared/ui/components/badge";
import { Button } from "@/shared/ui/components/button";

export type HomeHeroProps = {
  readonly isSignedIn: boolean;
  readonly openAuth: () => void;
};

export function HomeHero({ isSignedIn, openAuth }: HomeHeroProps) {
  return (
    <section className="grid items-center gap-4 lg:grid-cols-[1.08fr_1fr] lg:gap-0">
      <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
        <Badge
          variant="secondary"
          className="gap-2 px-3 py-1.5 text-[13px] font-semibold [&>svg]:size-4"
        >
          <Sparkles aria-hidden="true" />
          English conversation practice
        </Badge>
        <h1 className="home-hero-title mt-5 font-display text-[clamp(1.75rem,8.7vw,3.5rem)] leading-[1.15] font-extrabold tracking-[-0.035em] lg:text-[clamp(2.75rem,4.55vw,3.55rem)]">
          Learn English with{" "}
          <span className="block text-primary">an AI scene partner.</span>
        </h1>
        <p className="home-hero-subtitle mt-5 max-w-[30rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Practice everyday conversations with AI, build your vocabulary, and
          review new words at your own pace.
        </p>
        <div className="home-hero-cta mt-7 flex w-full flex-wrap justify-center gap-3 max-[365px]:flex-col lg:justify-start">
          <Button
            className="h-12 rounded-full has-[>svg]:px-4 sm:h-13 sm:text-base sm:has-[>svg]:px-6"
            size="lg"
            {...(isSignedIn
              ? { render: <a href="/chat/index" /> }
              : { onClick: openAuth, type: "button" as const })}
          >
            {isSignedIn ? "Continue practice" : "Start learning"}
            <ArrowRight aria-hidden="true" className="size-[18px]" />
          </Button>
          <Button
            className="h-12 rounded-full has-[>svg]:px-4 sm:h-13 sm:text-base sm:has-[>svg]:px-6"
            size="lg"
            render={<a href="/courses/index" />}
            variant="outline"
          >
            <BookOpen aria-hidden="true" className="size-[18px]" />
            View courses
          </Button>
        </div>
      </div>
      <div className="home-hero-visual relative mx-auto my-3 w-[78%] max-w-64 sm:max-w-80 lg:max-w-[25rem]">
        <div
          aria-hidden="true"
          className="absolute inset-0 rotate-6 rounded-[12%] bg-secondary ring-1 ring-primary/10"
        />
        <img
          src={brandImage}
          width={886}
          height={886}
          alt=""
          fetchPriority="high"
          className="relative h-auto w-full rounded-[12%] shadow-md ring-1 ring-border dark:brightness-75"
        />
      </div>
    </section>
  );
}
