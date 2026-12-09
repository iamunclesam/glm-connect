"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/lib/church-data";

export function PhotoGallery({ items }: { items: GalleryItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      return () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }
  }, []);

  if (!items.length) return null;

  const activeItem = items[activeIndex] ?? items[0];

  function openPhoto(idx: number) {
    setActiveIndex(idx);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <figure
            key={`${item.src}-${idx}`}
            className="group overflow-hidden rounded-2xl border border-[#E4E5E9] bg-white"
          >
            <button
              type="button"
              onClick={() => openPhoto(idx)}
              className="block w-full text-left"
              aria-label={`View photo: ${item.caption}`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0F1F3]">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </button>
            <figcaption className="px-4 py-3 text-sm font-medium text-[#141518]">
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="glm-dialog glm-dialog-wide"
      >
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h1 id={titleId} className="text-base font-bold text-[#141518]">
              {activeItem.caption}
            </h1>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close photo preview"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#525660] hover:bg-[#F2F3F5] hover:text-[#141518]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F0F1F3]">
            <Image
              src={activeItem.src}
              alt={activeItem.alt}
              fill
              sizes="(max-width: 900px) 92vw, 840px"
              className="object-cover"
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-[#525660]">{activeItem.alt}</p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
                }
                aria-label="Previous photo"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8DBE2] hover:bg-[#F7F7F8]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % items.length)}
                aria-label="Next photo"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8DBE2] hover:bg-[#F7F7F8]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

