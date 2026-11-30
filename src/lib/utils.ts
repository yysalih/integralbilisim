import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Açık zeminde küçük metin için vurgu renginin koyu tonu. Yazı/hizmet renkleri
 * (ör. #3b82f6) açık zeminde 4,5:1 kontrastı tutturamıyor; renk kimliği korunur.
 */
export const accentInk = (hex: string) => `color-mix(in oklch, ${hex} 70%, #000)`;
