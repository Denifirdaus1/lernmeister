/**
 * Pick a deterministic accent color for a folder card based on its UUID.
 * Returns a Tailwind class name pointing to one of the theme accent colors.
 */
const PALETTE = [
  'bg-primary',
  'bg-accent-purple',
  'bg-accent-green',
  'bg-accent-amber',
  'bg-accent-red',
] as const;

export function folderAccentClass(folderId: string): string {
  // Sum char codes — cheap and stable across renders.
  let sum = 0;
  for (let i = 0; i < folderId.length; i++) sum += folderId.charCodeAt(i);
  return PALETTE[sum % PALETTE.length] as string;
}
