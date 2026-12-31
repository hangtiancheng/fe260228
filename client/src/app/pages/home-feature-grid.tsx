import { Brain, MessageCircleHeart, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/components/card";

const features = [
  {
    content:
      "Practice inside realistic scenarios instead of memorizing isolated phrases.",
    icon: MessageCircleHeart,
    tone: "bg-secondary text-primary",
    title: "Context-first speaking",
  },
  {
    content: "Ask for corrections, request examples, and try another role.",
    icon: Brain,
    tone: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
    title: "Adaptive AI coaching",
  },
  {
    content: "Sign in to keep your mastered words and profile across sessions.",
    icon: ShieldCheck,
    tone: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
    title: "Progress that follows you",
  },
] as const;

export function HomeFeatureGrid() {
  return (
    <section className="grid gap-5 md:grid-cols-3">
      {features.map((feature) => {
        const Icon = feature.icon;

        return (
          <motion.article
            className="home-feature-card"
            key={feature.title}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card className="h-full gap-2 sm:gap-2">
              <CardHeader className="gap-4">
                <div
                  className={`grid size-12 place-items-center rounded-2xl ${feature.tone}`}
                >
                  <Icon aria-hidden="true" size={24} />
                </div>
                <CardTitle className="font-display text-lg font-bold tracking-tight">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">
                  {feature.content}
                </p>
              </CardContent>
            </Card>
          </motion.article>
        );
      })}
    </section>
  );
}
