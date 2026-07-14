import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { categoryService } from "../services/categoryService";
import type { CategoryDto, CreateCategoryDto } from "../types/category";
import { categoryIconOptions, rowsPerPageOptions } from "../utils/constants";
import { getApiErrorMessage } from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const categorySchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color."),
  icon: z.string().trim().min(1, "Icon is required.").max(100)
});

type CategoryFormValues = z.infer<typeof categorySchema>;

type CategoryDialogProps = {
  open: boolean;
  initialValue: CategoryDto | null;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: CreateCategoryDto) => void;
};

function CategoryDialog({
  open,
  initialValue,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: CategoryDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      color: "#6366F1",
      icon: "category"
    }
  });

  useEffect(() => {
    reset({
      name: initialValue?.name ?? "",
      color: initialValue?.color || "#6366F1",
      icon: initialValue?.icon || "category"
    });
  }, [initialValue, open, reset]);

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialValue ? "Edit Category" : "New Category"}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="category-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error && <Alert severity="error">{error}</Alert>}
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Name"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="color"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Color"
                  type="color"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="icon"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="category-icon-label">Icon</InputLabel>
                  <Select {...field} labelId="category-icon-label" label="Icon">
                    {categoryIconOptions.map((icon) => (
                      <MenuItem key={icon} value={icon}>
                        {icon}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="category-form"
          variant="contained"
          disabled={isSubmitting || (Boolean(initialValue) && !isDirty)}
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  const categories = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (categoriesQuery.data ?? []).filter((category) => {
      if (!searchValue) {
        return true;
      }

      return [category.name, category.icon, category.color]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      name: (category) => category.name,
      icon: (category) => category.icon,
      color: (category) => category.color
    });
  }, [categoriesQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(
    () => getPageRows(categories, page, rowsPerPage),
    [categories, page, rowsPerPage]
  );

  const saveMutation = useMutation({
    mutationFn: (values: CreateCategoryDto) => {
      if (editingCategory) {
        return categoryService.updateCategory(editingCategory.id, values);
      }

      return categoryService.createCategory(values);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
      await queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
      setDialogOpen(false);
      setEditingCategory(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryService.deleteCategory(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
      await queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
      setDeletingCategory(null);
    }
  });

  const openCreate = () => {
    setEditingCategory(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (category: CategoryDto) => {
    setEditingCategory(category);
    setFormError(null);
    setDialogOpen(true);
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  };

  if (categoriesQuery.isLoading) {
    return <LoadingState label="Loading categories" />;
  }

  if (categoriesQuery.error) {
    return <ErrorState error={categoriesQuery.error} />;
  }

  return (
    <>
      <PageHeader
        title="Categories"
        eyebrow="Spending groups"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New Category
          </Button>
        }
      />

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
        </Box>
      )}

      <SectionCard
        title={`${categories.length} Categories`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={() => void categoriesQuery.refetch()}
            isRefreshing={categoriesQuery.isFetching}
          />
        }
      >
        {categories.length === 0 ? (
          <EmptyState
            title="No categories found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Category
              </Button>
            }
          />
        ) : (
          <>
            <Box sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Name
                    </SortableTableCell>
                    <SortableTableCell sortKey="icon" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Icon
                    </SortableTableCell>
                    <SortableTableCell sortKey="color" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Color
                    </SortableTableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((category) => (
                    <TableRow key={category.id} hover>
                      <TableCell data-label="Name">
                        <Typography fontWeight={800}>{category.name}</Typography>
                      </TableCell>
                      <TableCell data-label="Icon">{category.icon}</TableCell>
                      <TableCell data-label="Color">
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              width: 22,
                              height: 22,
                              borderRadius: 0.75,
                              bgcolor: category.color,
                              border: 1,
                              borderColor: "divider"
                            }}
                          />
                          <Typography variant="body2">{category.color}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Actions" align="right">
                        <Tooltip title="Edit category">
                          <IconButton aria-label={`Edit ${category.name}`} onClick={() => openEdit(category)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete category">
                          <IconButton
                            aria-label={`Delete ${category.name}`}
                            color="error"
                            onClick={() => setDeletingCategory(category)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <TablePagination
              component="div"
              count={categories.length}
              page={page}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={rowsPerPageOptions}
              onPageChange={(_, nextPage) => setPage(nextPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
            />
          </>
        )}
      </SectionCard>

      <CategoryDialog
        open={dialogOpen}
        initialValue={editingCategory}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Delete Category"
        description={`Delete ${deletingCategory?.name ?? "this category"}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={() => {
          if (deletingCategory) {
            deleteMutation.mutate(deletingCategory.id);
          }
        }}
      />
    </>
  );
}
