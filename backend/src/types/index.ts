import { Node } from "neo4j-driver";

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

export type Neo4jNode = Node<number | bigint, Record<string, unknown>>;

export function extractCourse(node: Neo4jNode): Course {
  return {
    id: String(node.properties["code"]),
    name: String(node.properties["name"]),
    code: String(node.properties["code"]),
    semester: Number(node.properties["semester"]),
    creditHours: Number(node.properties["creditHours"]),
  };
}
