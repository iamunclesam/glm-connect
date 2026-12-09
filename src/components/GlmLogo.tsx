export function GlmLogo({
  compact = false,
  subtitle = "Gospel Labour Ministry",
  inverted = false,
}: {
  compact?: boolean;
  subtitle?: string;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-3">
      <img
        src="https://res.cloudinary.com/dp2shlxl3/image/upload/v1796817207/glm-logo_vzfd0l.png"
        alt="GLM Logo"
        className="h-10 w-10 shrink-0 object-contain"
      />

      <span className="flex flex-col leading-tight">
        <span
          className={`text-base font-bold tracking-tight ${
            inverted ? "text-white" : "text-[#141518]"
          }`}
        >
          GLM{" "}
          <span className={inverted ? "text-white" : "text-[#E60000]"}>
            Connect
          </span>
        </span>

        {!compact && (
          <span
            className={`text-xs font-medium ${
              inverted ? "text-white/80" : "text-[#525660]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}