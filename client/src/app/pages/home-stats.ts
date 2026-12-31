import {
  Clock3,
  GraduationCap,
  Smile,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type HomeStat = {
  readonly displayValue: string;
  readonly icon: LucideIcon;
  readonly label: string;
  readonly suffix: string;
  readonly target: number;
};

export const homeStats = [
  {
    displayValue: "8",
    icon: GraduationCap,
    label: "Exam tracks",
    suffix: "",
    target: 8,
  },
  {
    displayValue: "5",
    icon: UsersRound,
    label: "Chat roles",
    suffix: "",
    target: 5,
  },
  {
    displayValue: "10",
    icon: Smile,
    label: "Words per full round",
    suffix: "",
    target: 10,
  },
  {
    displayValue: "1",
    icon: Clock3,
    label: "Optional report per day",
    suffix: "",
    target: 1,
  },
] as const satisfies readonly HomeStat[];
