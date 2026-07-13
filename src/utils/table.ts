export type SortDirection = "asc" | "desc";

export type SortAccessors<T> = Record<
  string,
  (item: T) => string | number | boolean | Date | null | undefined
>;

function normalizeSortValue(value: string | number | boolean | Date | null | undefined) {
  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "string") {
    return value.toLowerCase();
  }

  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }

  return value ?? "";
}

export function sortRows<T>(
  rows: T[],
  sortKey: string,
  sortDirection: SortDirection,
  accessors: SortAccessors<T>
) {
  const accessor = accessors[sortKey];

  if (!accessor) {
    return rows;
  }

  return [...rows].sort((first, second) => {
    const firstValue = normalizeSortValue(accessor(first));
    const secondValue = normalizeSortValue(accessor(second));

    if (firstValue < secondValue) {
      return sortDirection === "asc" ? -1 : 1;
    }

    if (firstValue > secondValue) {
      return sortDirection === "asc" ? 1 : -1;
    }

    return 0;
  });
}

export function getPageRows<T>(rows: T[], page: number, rowsPerPage: number) {
  return rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
}
