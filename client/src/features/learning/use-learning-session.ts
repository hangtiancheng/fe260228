import { useCallback, useRef, useEffect, useMemo, useState } from "react";
import { useAppServices } from "../../app/use-app-services";
import type { Word } from "../../shared/api/word-schema";
import {
  createSpellingCells,
  isSpellingComplete,
  updateSpellingCell,
} from "./spelling-state";

export function useLearningSession(courseId: string) {
  const { api, session } = useAppServices();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWordHidden, setIsWordHidden] = useState(true);
  const [words, setWords] = useState<readonly Word[]>([]);
  const currentWord = words[currentIndex];
  const [cells, setCells] = useState(createSpellingCells(""));
  const isComplete = useMemo(() => isSpellingComplete(cells), [cells]);

  const generation = useRef<symbol | null>(null);
  const loadWords = useCallback(() => {
    setWords([]);
    const id = Symbol();
    generation.current = id;
    setIsLoading(true);
    setError(null);
    void api.learn
      .getWordList(courseId)
      .then((nextWords) => {
        if (id !== generation.current) return;
        setWords(nextWords);
        setCurrentIndex(0);
      })
      .catch(() => {
        if (id === generation.current)
          setError("Unable to load learning words.");
      })
      .finally(() => {
        if (id === generation.current) setIsLoading(false);
      });
  }, [api.learn, courseId]);

  useEffect(() => {
    loadWords();
    return () => {
      generation.current = null;
    };
  }, [loadWords]);

  useEffect(() => {
    setIsWordHidden(true);
    setCells(createSpellingCells(currentWord?.word ?? ""));
  }, [currentWord]);

  const saveMasteredWords = async () => {
    if (isLoading || !words.length || currentWord) return;
    const owner = session.getState().user?.id;
    const id = generation.current;
    setIsLoading(true);
    try {
      const result = await api.learn.saveWordMaster(
        words.map((word) => word.id),
      );
      const user = session.getState().user;
      if (user && user.id === owner)
        session.setUser({
          ...user,
          wordNumber: result.wordNumber,
          dayNumber: result.dayNumber,
        });
      if (generation.current === id) loadWords();
    } catch {
      if (generation.current === id) {
        setIsLoading(false);
        setError("Unable to save. Please retry.");
      }
    }
  };

  return {
    cells,
    currentIndex,
    currentWord,
    error,
    isComplete,
    isLoading,
    isWordHidden,
    next: () => {
      if (isComplete) setCurrentIndex(currentIndex + 1);
    },
    previous: () => setCurrentIndex((index) => Math.max(0, index - 1)),
    saveMasteredWords,
    setIsWordHidden,
    updateCell: (index: number, input: string) => {
      setCells((current) => updateSpellingCell(current, index, input));
    },
    words,
  };
}
