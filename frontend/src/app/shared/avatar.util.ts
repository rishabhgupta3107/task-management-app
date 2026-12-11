/** Deterministic initials avatar derived from a name/username. */
export function initialsOf(name: string | undefined | null, username: string): string {
  const source = (name && name.trim()) || username || '?';
  const parts = source.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** A stable hue from a string, so each person keeps one quiet, flat colour (no gradient). */
export function avatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const h = Math.abs(hash) % 360;
  return `oklch(56% 0.09 ${h})`;
}
