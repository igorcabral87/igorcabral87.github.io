import { Link } from "@tanstack/react-router";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/design-system/my-cozy-library-7c7fd7";
import { LanguageSwitch } from "@/components/site/LanguageSwitch";
import { useLanguage } from "@/lib/i18n";

export function SiteHeader({ showLogo = true }: { showLogo?: boolean }) {
  const { t } = useLanguage();
  // Hides while scrolling down, returns on the way up.
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? 0);
    if (y < 128 || delta < -4) setHidden(false);
    else if (delta > 4) setHidden(true);
  });
  return (
    <header className={`fixed inset-x-0 top-0 z-50 bg-ink/80 backdrop-blur transition-transform duration-300 focus-within:translate-y-0 ${hidden ? "-translate-y-full" : ""}`}>
      <div className="mx-auto grid h-32 max-w-7xl grid-cols-3 items-center px-6">
        <nav aria-label={t.blog}><Link to="/blog" className="text-muted-foreground hover:text-paper focus-visible:outline-accent-lime">{t.blog}</Link></nav>
        <Link to="/" aria-label={t.homeAria} className="flex h-full items-center justify-center">
          {showLogo ? (
            <motion.div layoutId="brand-logo" transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}>
              <Logo className="h-auto w-full sm:h-30 sm:w-auto" />
            </motion.div>
          ) : (
            <div className="h-30 w-96" aria-hidden />
          )}
        </Link>
        <div className="flex justify-end">
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
