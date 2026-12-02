import Image from "next/image";
import { GarmentArt } from "@/components/store/garment-art";
import { cn } from "@/lib/utils";

const OPTIMIZABLE = /^https:\/\/(images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com|[a-z0-9-]+\.supabase\.co)\//;

/** Studio cut-outs from the home rail sit on the card colour instead of being cropped. */
const CUTOUT = /^\/home\/rail-/;

/** Product image with a drawn-garment fallback. Parent sets the size/aspect. */
export function ProductThumb({
  image,
  garment,
  color,
  name,
  className,
  artClassName,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority,
  imgClassName,
}: {
  image?: string | null;
  garment: string;
  color: string;
  name: string;
  className?: string;
  artClassName?: string;
  sizes?: string;
  priority?: boolean;
  imgClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-stone", className)}>
      {image ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={!OPTIMIZABLE.test(image)}
          className={cn(CUTOUT.test(image) ? "object-contain p-[8%]" : "object-cover", imgClassName)}
        />
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center p-[12%]", artClassName)}>
          <GarmentArt type={garment} color={color} title={name} />
        </div>
      )}
    </div>
  );
}
