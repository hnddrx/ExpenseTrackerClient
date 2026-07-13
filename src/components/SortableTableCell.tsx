import TableCell, { type TableCellProps } from "@mui/material/TableCell";
import TableSortLabel from "@mui/material/TableSortLabel";
import type { ReactNode } from "react";
import type { SortDirection } from "../utils/table";

type SortableTableCellProps = TableCellProps & {
  sortKey: string;
  activeKey: string;
  direction: SortDirection;
  onSort: (key: string) => void;
  children: ReactNode;
};

export function SortableTableCell({
  sortKey,
  activeKey,
  direction,
  onSort,
  children,
  ...tableCellProps
}: SortableTableCellProps) {
  const active = activeKey === sortKey;

  return (
    <TableCell
      sortDirection={active ? direction : false}
      {...tableCellProps}
    >
      <TableSortLabel
        active={active}
        direction={active ? direction : "asc"}
        onClick={() => onSort(sortKey)}
      >
        {children}
      </TableSortLabel>
    </TableCell>
  );
}
