import type { Settings } from "@/lib/data/types";

/*
 * The photo is kept with the other settings, so copies, Undo and deleting everything include it.
 * Settings in lib/data/types.ts doesn't have a field for it yet. Once it does, photoOf can go.
 */
type WithPhoto = Settings & { photo?: string };

export const photoOf = (settings: Settings) => (settings as WithPhoto).photo ?? "";
export const withPhoto = (photo: string): Partial<Settings> => ({ photo }) as Partial<WithPhoto>;

const SIZE = 192;

/** Cuts the middle out of a picture and makes it small, so it fits in this browser. Throws when it can't be read. */
export async function shrink(file: File): Promise<string> {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
  canvas.getContext("2d")!.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  picture.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
