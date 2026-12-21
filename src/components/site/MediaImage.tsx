import Image from "next/image";
import { mediaUrl } from "@/lib/env";

type Props = {
  path: string | null;
  alt: string;
  sizes: string;
  className?: string;
  fill?: boolean;
  width?: number | null;
  height?: number | null;
  priority?: boolean;
};

/** Imagem do Storage otimizada pelo Next (formatos modernos, lazy loading). */
export function MediaImage({ path, alt, sizes, className, fill, width, height, priority }: Props) {
  const src = mediaUrl(path);
  if (!src) return null;
  if (fill || !width || !height) {
    return <Image src={src} alt={alt} fill sizes={sizes} className={className} priority={priority} />;
  }
  return (
    <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className={className} priority={priority} />
  );
}
