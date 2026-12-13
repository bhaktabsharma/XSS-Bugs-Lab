import type { Difficulty } from "./labs-data";

export const DIFFICULTY_STYLES: Record<
  Difficulty,
  { text: string; dot: string }
> = {
  Beginner: { text: "text-teal", dot: "bg-teal" },
  Intermediate: { text: "text-amber", dot: "bg-amber" },
  Advanced: { text: "text-[#e8935f]", dot: "bg-[#e8935f]" },
  Expert: { text: "text-coral", dot: "bg-coral" },
  Pro: { text: "text-[#c77dff]", dot: "bg-[#c77dff]" },
};
