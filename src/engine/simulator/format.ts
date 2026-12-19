/** 割合を % 表記にする。99.95% 以上と 0 は整数、それ以外は小数 1 桁 */
export function formatPct(r: number): string {
  const p = r * 100;
  return `${p >= 99.95 || p === 0 ? p.toFixed(0) : p.toFixed(1)}%`;
}

/** 数を整数に丸め、3 桁ごとに区切る */
export function formatCount(n: number): string {
  return Math.round(n).toLocaleString();
}
