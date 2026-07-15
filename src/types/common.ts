export interface CursorPage<T> {
  data: T[];
  nextCursor: number | null;
  total: number;
}
