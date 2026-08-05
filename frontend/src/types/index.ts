export interface Course {
  id: string;
  name: string;
  code: string;
  semester: number;
  creditHours: number;
}

export interface CourseWithRelations extends Course {
  prerequisites: Course[];
  dependents: Course[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
