import brandImage from "@/assets/brand.jpeg";
import { BookOpen, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import type { Course } from "../../shared/api/course-schema";
import { Badge } from "@/shared/ui/components/badge";
import { Button } from "@/shared/ui/components/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/shared/ui/components/card";
import { createCourseImageUrl } from "./course-image";

export type CourseCardProps = {
  readonly course: Course;
  readonly serverBaseUrl: string;
};

export function CourseCard({ course, serverBaseUrl }: CourseCardProps) {
  const url = course.url.trim();
  const imageUrl =
    !url || /(?:^|\/)react\.svg(?:[?#]|$)/i.test(url)
      ? brandImage
      : createCourseImageUrl(serverBaseUrl, url);
  const learnUrl = `/courses/learn/${encodeURIComponent(course.id)}/${encodeURIComponent(course.name)}`;

  return (
    <motion.div
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card className="h-full overflow-hidden pt-0 shadow-sm transition-shadow hover:shadow-md sm:pt-0">
        <div className="relative aspect-video overflow-hidden rounded-t-lg bg-muted">
          <img
            alt={course.name}
            className="size-full object-cover dark:brightness-75"
            src={imageUrl}
            onError={({ currentTarget }) => {
              if (currentTarget.getAttribute("src") !== brandImage) {
                currentTarget.src = brandImage;
              }
            }}
          />
          <Badge
            className="absolute top-4 left-4 bg-card text-primary"
            variant="secondary"
          >
            Vocabulary
          </Badge>
        </div>
        <CardHeader>
          <h3 className="font-display text-lg leading-none font-semibold tracking-tight">
            {course.name}
          </h3>
        </CardHeader>
        <CardContent>
          <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
            {course.description ?? "Focused vocabulary practice course."}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <GraduationCap aria-hidden="true" size={16} />
              {course.teacher}
            </span>
            <span className="text-xl font-black text-primary">
              ¥{course.price}
            </span>
          </div>
        </CardContent>
        <CardFooter className="mt-auto">
          <Button className="w-full" render={<a href={learnUrl} />}>
            <BookOpen aria-hidden="true" />
            Start learning
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
