import Image from "next/image";
import { cn } from "@/lib/utils";

interface PlateImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  muted?: boolean;
}

/** Dish photography cropped to its ceramic plate, lifted off the page with a soft shadow. */
export function PlateImage({ src, alt, sizes, className, priority, muted }: PlateImageProps) {
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-full bg-blush/40 shadow-plate",
        muted && "opacity-60 grayscale",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="scale-[1.18] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.24]"
      />
    </div>
  );
}
