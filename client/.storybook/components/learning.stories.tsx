import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Word } from "../../src/shared/api/word-schema";
import { SpellingGrid } from "../../src/features/learning/spelling-grid";
import { useState } from "react";
import {
  createSpellingCells,
  updateSpellingCell,
} from "../../src/features/learning/spelling-state";
import { WordDetailCard } from "../../src/features/learning/word-detail-card";

const word: Word = {
  createdAt: "2026-05-17T00:00:00.000Z",
  definition: "To improve a skill through repeated practice.",
  id: "word-1",
  phonetic: "/prektis/",
  translation: "A focused exercise that helps build fluency.",
  updatedAt: "2026-05-17T00:00:00.000Z",
  word: "practice",
};

const meta = {
  title: "Features/Learning",
} satisfies Meta;

export default meta;

type Story = StoryObj;

function Practice() {
  const [hidden, setHidden] = useState(false);
  const [cells, setCells] = useState(() => createSpellingCells(word.word));
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <WordDetailCard
        isHidden={hidden}
        toggleHidden={() => setHidden((v) => !v)}
        word={word}
      />
      <SpellingGrid
        cells={cells}
        updateCell={(i, value) =>
          setCells((current) => updateSpellingCell(current, i, value))
        }
      />
    </div>
  );
}
export const PracticeStep: Story = { render: () => <Practice /> };
