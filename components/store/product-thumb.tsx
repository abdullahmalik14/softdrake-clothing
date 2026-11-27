import { GarmentArt } from "@/components/store/garment-art";
import { cn } from "@/lib/utils";

export function ProductThumb({
  image,
  garment,
  color,
  name,
  className,
  artClassName,
}: {
  image?: string | null;
  garment: string;
  color: string;
  name: string;
  className?: string;
  artClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-[#e9e4d9]", className)}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center p-[12%]", artClassName)}>
          <GarmentArt type={garment} color={color} title={name} />
        </div>
      )}
    </div>
  );
}
