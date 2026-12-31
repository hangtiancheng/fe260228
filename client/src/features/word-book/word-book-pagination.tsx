import { Button } from "@/shared/ui/components/button";

export type WordBookPaginationProps = {
  readonly page: number;
  readonly setPage: (page: number) => void;
  readonly total: number;
  readonly totalPages: number;
};

export function WordBookPagination({
  page,
  setPage,
  total,
  totalPages,
}: WordBookPaginationProps) {
  return (
    <div className="mx-auto flex flex-wrap justify-center gap-2 sm:gap-0">
      <Button
        className="rounded-l-md sm:rounded-r-none"
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
        type="button"
        variant="outline"
      >
        Previous
      </Button>
      <span className="order-first inline-flex min-h-9 w-full items-center justify-center rounded-none border bg-background px-4 text-sm sm:order-none sm:w-auto sm:border-x-0 dark:border-input dark:bg-input/30">
        Page {page} / {totalPages} · {total} words
      </span>
      <Button
        className="rounded-r-md sm:rounded-l-none"
        disabled={page >= totalPages}
        onClick={() => setPage(page + 1)}
        type="button"
        variant="outline"
      >
        Next
      </Button>
    </div>
  );
}
