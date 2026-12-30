import { Button } from "@/design-system/my-cozy-library-7c7fd7";
import { useLanguage, type Lang } from "@/lib/i18n";

export function LanguageSwitch() {
  const { lang, setLang, t } = useLanguage();
  const items: { code: Lang; label: string; chip: string }[] = [
    { code: "en", label: t.switchEn, chip: "EN" },
    { code: "pt", label: t.switchPt, chip: "PT" },
  ];
  return (
    <div className="flex items-center gap-2">
      {items.map(({ code, label, chip }) => (
        <Button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-label={label}
          title={label}
          aria-pressed={lang === code}
          variant={lang === code ? "outline" : "ghost"}
          size="sm"
          className={lang === code ? undefined : "opacity-50"}
        >
          {chip}
        </Button>
      ))}
    </div>
  );
}
