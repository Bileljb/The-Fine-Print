export const PAGE_SIZE = 9;

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

/** Page 1 lives at /articles; later pages at /articles/page/N. */
export function pageHref(n: number): string {
  return n === 1 ? "/articles" : `/articles/page/${n}`;
}
