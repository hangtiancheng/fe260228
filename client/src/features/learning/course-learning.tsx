import { useAuthSession } from "../auth";
import { useAppServices } from "../../app/use-app-services";
import { AuthDialog } from "../auth-ui";
import { BookOpen } from "lucide-react";
import { Card } from "@/shared/ui/components/card";
import { useState } from "react";
import { Badge } from "@/shared/ui/components/badge";
import { Button } from "@/shared/ui/components/button";
import { EmptyState, ErrorState, LoadingState } from "../../shared/ui";
import { LearningCompleteCard } from "./learning-complete-card";
import type { LearnRouteParams } from "./learn-route-params";
import { SpellingGrid } from "./spelling-grid";
import { useLearningSession } from "./use-learning-session";
import { WordDetailCard } from "./word-detail-card";

export type CourseLearningProps = {
  readonly params: LearnRouteParams | null;
};

export function CourseLearning({ params }: CourseLearningProps) {
  const { session } = useAppServices();
  const { user } = useAuthSession(session);
  const [open, setOpen] = useState(false);
  if (!params) return <ErrorState />;

  if (!user)
    return (
      <>
        <Card className="min-h-96 items-center justify-center rounded-3xl px-5 text-center">
          <BookOpen
            className="size-14 rounded-2xl bg-secondary p-3 text-primary"
            aria-hidden="true"
          />
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            {params.title}
          </h1>
          <Button onClick={() => setOpen(true)}>Sign in to practice</Button>
        </Card>
        <AuthDialog isOpen={open} close={() => setOpen(false)} />
      </>
    );
  return (
    <CourseLearningContent
      key={user.id + ":" + params.courseId}
      courseId={params.courseId}
      title={params.title}
    />
  );
}

type CourseLearningContentProps = {
  readonly courseId: string;
  readonly title: string;
};

function CourseLearningContent({
  courseId,
  title,
}: CourseLearningContentProps) {
  const session = useLearningSession(courseId);
  const currentPosition = session.currentIndex + 1;

  return (
    <div className="flex flex-col gap-6">
      <header className="text-center">
        <Badge variant="secondary" className="mb-3">
          Learning mode
        </Badge>
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-muted-foreground">
          Spell each word after reading the definition and translation.
        </p>
      </header>
      {session.error ? <ErrorState /> : null}
      {session.isLoading ? <LoadingState /> : null}
      {!session.error && !session.isLoading && session.words.length === 0 ? (
        <EmptyState />
      ) : null}
      {session.currentWord ? (
        <>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              Word {currentPosition} / {session.words.length}
            </span>
          </div>
          <WordDetailCard
            isHidden={session.isWordHidden}
            toggleHidden={() => session.setIsWordHidden((value) => !value)}
            word={session.currentWord}
          />
          <SpellingGrid cells={session.cells} updateCell={session.updateCell} />
          {!session.isComplete ? (
            <p className="text-center text-sm text-muted-foreground">
              Spell the word correctly to continue.
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={session.previous} type="button">
              Previous
            </Button>
            <Button
              disabled={!session.isComplete}
              onClick={session.next}
              type="button"
            >
              Next
            </Button>
          </div>
        </>
      ) : null}
      {!session.isLoading &&
      !session.currentWord &&
      session.words.length > 0 ? (
        <LearningCompleteCard saveMasteredWords={session.saveMasteredWords} />
      ) : null}
    </div>
  );
}
