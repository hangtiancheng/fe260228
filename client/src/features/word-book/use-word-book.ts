import { useEffect, useMemo, useState } from "react";
import { useAppServices } from "../../app/use-app-services";
import type { WordList } from "../../shared/api/word-schema";
import {
  createWordQuery,
  toggleWordFilter,
  type WordBookFilters,
  type WordFilterKey,
} from "./word-filter";

const pageSize = 12;

export function useWordBook() {
  const { api } = useAppServices();
  const [filters, setFilters] = useState<WordBookFilters>({
    selected: new Set(),
    word: "",
  });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<WordList>({ list: [], total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const totalPages = Math.max(1, Math.ceil(result.total / pageSize));
  const query = useMemo(
    () => createWordQuery(filters, page, pageSize),
    [filters, page],
  );

  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      void api.wordBook
        .getWordBookList(query)
        .then((data) => {
          if (active) setResult(data);
        })
        .catch(() => {
          if (active) {
            setResult({ list: [], total: 0 });
            setError("Unable to load word book.");
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api.wordBook, query, reload]);
  return {
    error,
    filters,
    isLoading,
    page,
    pageSize,
    search: () => {
      setPage(1);
      setReload((n) => n + 1);
    },
    setPage,
    setWord: (word: string) => {
      setPage(1);
      setFilters((current) => ({ ...current, word }));
    },
    toggleFilter: (key: WordFilterKey) => {
      setPage(1);
      setFilters((current) => ({
        ...current,
        selected: toggleWordFilter(current.selected, key),
      }));
    },
    total: result.total,
    totalPages,
    words: result.list,
  };
}
