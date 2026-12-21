import Image from "next/image";
import { BRAND_LOGO } from "@/lib/brand";

type Props = {
  /** Altura de exibição em px; a largura segue a proporção original do arquivo. */
  height: number;
  className?: string;
  priority?: boolean;
  label?: string;
};

export function Logo({ height, className, priority, label = "Street Company Barbearia" }: Props) {
  if (!BRAND_LOGO) {
    return (
      <span className={`logo-fallback ${className ?? ""}`} style={{ fontSize: height * 0.42 }}>
        {label}
      </span>
    );
  }
  const width = Math.round((BRAND_LOGO.width / BRAND_LOGO.height) * height);
  return (
    <Image
      src={BRAND_LOGO.src}
      width={width}
      height={height}
      alt={label}
      priority={priority}
      className={className}
      style={{ width, height: "auto", objectFit: "contain" }}
      unoptimized={BRAND_LOGO.src.endsWith(".svg")}
    />
  );
}
