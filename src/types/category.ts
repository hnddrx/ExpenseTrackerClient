export type CategoryDto = {
  id: number;
  name: string;
  color: string;
  icon: string;
};

export type CreateCategoryDto = {
  name: string;
  color: string;
  icon: string;
};

export type UpdateCategoryDto = CreateCategoryDto;
