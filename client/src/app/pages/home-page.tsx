import { useState } from "react";
import { useAuthSession } from "../../features/auth";
import { AuthDialog } from "../../features/auth-ui";
import { WordMarquee } from "../../features/word-marquee";
import { useAppServices } from "../use-app-services";
import { HomeFeatureGrid } from "./home-feature-grid";
import { HomeHero } from "./home-hero";
import { HomeStatGrid } from "./home-stat-grid";
import { useHomeMotion } from "./use-home-motion";

export function HomePage() {
  const { session } = useAppServices();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const { user } = useAuthSession(session);
  const containerRef = useHomeMotion();

  return (
    <div className="flex flex-col gap-7 sm:gap-10" ref={containerRef}>
      <HomeHero
        isSignedIn={Boolean(user)}
        openAuth={() => {
          setIsAuthOpen(true);
        }}
      />
      <WordMarquee />
      <section className="home-intro mt-3 text-center">
        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          A sharper way to practice
        </h2>
      </section>
      <HomeFeatureGrid />
      <HomeStatGrid />
      <AuthDialog
        close={() => {
          setIsAuthOpen(false);
        }}
        isOpen={isAuthOpen}
      />
    </div>
  );
}
