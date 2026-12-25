import gravityMark from "../assets/physics.png";

const SIZE_STYLES = {
  sm: {
    badge: "h-7 w-7 rounded-lg p-1.5",
    text: "text-lg",
    gap: "gap-2",
  },
  md: {
    badge: "h-9 w-9 rounded-lg p-1.5",
    text: "text-2xl",
    gap: "gap-2.5",
  },
  lg: {
    badge: "h-12 w-12 rounded-xl p-2",
    text: "text-3xl md:text-4xl",
    gap: "gap-3",
  },
};

function BrandLogo({ size = "md", theme = "light", asHeading = false }) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.md;
  const WordmarkTag = asHeading ? "h1" : "span";
  const isDark = theme === "dark";

  return (
    <span className={`group inline-flex items-center ${styles.gap}`}>
      <span
        className={`flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105 ${styles.badge} ${
          isDark
            ? "bg-navy-alt ring-1 ring-white/20"
            : "bg-gradient-to-br from-primary to-primary-dark shadow-sm ring-1 ring-inset ring-white/20"
        }`}
      >
        <img
          src={gravityMark}
          alt="Gravity logo"
          className="h-full w-full object-contain brightness-0 invert"
        />
      </span>

      <WordmarkTag
        className={`font-serif font-medium tracking-tight ${styles.text} ${
          isDark ? "text-cream" : "text-navy-alt"
        }`}
      >
        Gravity
      </WordmarkTag>
    </span>
  );
}

export default BrandLogo;
