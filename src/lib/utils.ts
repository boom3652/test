import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getFlockAge = (arrivalDate: string | null) => {
  if (!arrivalDate) return null;
  const arrival = new Date(arrivalDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - arrival.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  return { weeks, days, totalDays: diffDays };
};

export const formatAge = (arrivalDate: string | null) => {
  const age = getFlockAge(arrivalDate);
  if (!age) return 'N/A';
  if (age.weeks === 0) return `${age.days}j`;
  if (age.days === 0) return `${age.weeks}sem`;
  return `${age.weeks}sem ${age.days}j`;
};
