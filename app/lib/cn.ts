import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/* class merge helper used by the Magic UI components in app/components/magicui */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
