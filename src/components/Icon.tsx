/** Twemoji SVG icon from /public/images — decorative by default */
export function Icon({
  name,
  size = 28,
  className = "",
  animated = false,
}: {
  name: string;
  size?: number;
  className?: string;
  animated?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/${name}.svg`}
      alt=""
      width={size}
      height={size}
      className={`inline-block select-none ${animated ? "animate-float" : ""} ${className}`}
    />
  );
}
