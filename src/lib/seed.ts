// Mulberry32 seeded PRNG — deterministic random from a 32-bit seed
export function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateToSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}

export function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Get puzzle number (days since launch)
export function getPuzzleNumber(dateStr: string): number {
  const launch = new Date("2026-04-20");
  const current = new Date(dateStr);
  if (Number.isNaN(current.getTime())) {
    return (Math.abs(dateToSeed(dateStr)) % 100000) + 1;
  }
  return Math.floor((current.getTime() - launch.getTime()) / 86400000) + 1;
}
