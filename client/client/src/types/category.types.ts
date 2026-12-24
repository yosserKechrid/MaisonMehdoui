export interface Category {
  _id: string;
  name: string;
}

export interface CategoriesResponse {
  count: number;
  categories: Category[];
}

export interface CategoryResponse {
  message: string;
  category: Category;
}

export interface CategoryActionResponse {
  message: string;
}