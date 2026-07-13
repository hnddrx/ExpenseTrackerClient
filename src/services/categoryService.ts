import { httpClient } from "../api/httpClient";
import type {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto
} from "../types/category";

export const categoryService = {
  async getCategories() {
    const { data } = await httpClient.get<CategoryDto[]>("/Categories");
    return data;
  },

  async getCategory(id: number) {
    const { data } = await httpClient.get<CategoryDto>(`/Categories/${id}`);
    return data;
  },

  async createCategory(payload: CreateCategoryDto) {
    const { data } = await httpClient.post<CategoryDto>("/Categories", payload);
    return data;
  },

  async updateCategory(id: number, payload: UpdateCategoryDto) {
    const { data } = await httpClient.put<CategoryDto>(
      `/Categories/${id}`,
      payload
    );
    return data;
  },

  async deleteCategory(id: number) {
    await httpClient.delete(`/Categories/${id}`);
  }
};
