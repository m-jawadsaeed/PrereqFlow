import { getSession } from "../config/db";
import { CourseWithRelations, Course, Neo4jNode, extractCourse } from "../types";

export async function getAllCourses(): Promise<CourseWithRelations[]> {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (c:Course)
       OPTIONAL MATCH (c)-[:PREREQUISITE]->(pre:Course)
       OPTIONAL MATCH (dep)-[:PREREQUISITE]->(c)
       RETURN c, collect(DISTINCT pre) AS prereqs, collect(DISTINCT dep) AS deps`
    );

    return result.records.map((record) => {
      const course = extractCourse(record.get("c") as Neo4jNode);
      const prereqs = (record.get("prereqs") as Neo4jNode[]).map(extractCourse);
      const deps = (record.get("deps") as Neo4jNode[]).map(extractCourse);
      return { ...course, prerequisites: prereqs, dependents: deps };
    });
  } finally {
    await session.close();
  }
}

export async function getTransitivePrereqs(courseCode: string): Promise<Course[]> {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH path = (c:Course {code: $code})-[:PREREQUISITE*2..]->(prereq:Course)
       RETURN DISTINCT prereq
       ORDER BY prereq.semester, prereq.code`,
      { code: courseCode }
    );
    return result.records.map((r) => extractCourse(r.get("prereq") as Neo4jNode));
  } finally {
    await session.close();
  }
}

export async function getShortestPath(from: string, to: string): Promise<Course[]> {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (a:Course {code: $from}), (b:Course {code: $to})
       MATCH path = shortestPath((b)-[:PREREQUISITE*1..8]->(a))
       RETURN nodes(path) AS nodes`,
      { from, to }
    );

    if (result.records.length === 0) return [];

    const nodes = result.records[0].get("nodes") as Neo4jNode[];
    return nodes.map(extractCourse).reverse();
  } finally {
    await session.close();
  }
}
