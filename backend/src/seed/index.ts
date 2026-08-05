import dotenv from "dotenv";
dotenv.config();

import { connectDB, getSession, closeDB } from "../config/db";

interface CourseInput {
  name: string;
  code: string;
  semester: number;
  creditHours: number;
  prerequisites: string[];
}

const courses: CourseInput[] = [
  { name: "Programming Fundamentals", code: "CS101", semester: 1, creditHours: 3, prerequisites: [] },
  { name: "Introduction to ICT", code: "CS102", semester: 1, creditHours: 2, prerequisites: [] },
  { name: "Calculus and Analytical Geometry", code: "MATH101", semester: 1, creditHours: 3, prerequisites: [] },
  { name: "Applied Physics", code: "PHY101", semester: 1, creditHours: 3, prerequisites: [] },
  { name: "English Composition", code: "ENG101", semester: 1, creditHours: 3, prerequisites: [] },

  { name: "Object Oriented Programming", code: "CS201", semester: 2, creditHours: 3, prerequisites: ["CS101"] },
  { name: "Digital Logic Design", code: "CS202", semester: 2, creditHours: 3, prerequisites: [] },
  { name: "Discrete Structures", code: "CS203", semester: 2, creditHours: 3, prerequisites: [] },
  { name: "Communication Skills", code: "ENG201", semester: 2, creditHours: 2, prerequisites: [] },
  { name: "Islamic Studies / Ethics", code: "SS201", semester: 2, creditHours: 2, prerequisites: [] },

  { name: "Data Structures", code: "CS301", semester: 3, creditHours: 4, prerequisites: ["CS201"] },
  { name: "Database Systems", code: "CS302", semester: 3, creditHours: 3, prerequisites: ["CS201"] },
  { name: "Computer Organization & Assembly Language", code: "CS303", semester: 3, creditHours: 3, prerequisites: ["CS202"] },
  { name: "Probability and Statistics", code: "MATH301", semester: 3, creditHours: 3, prerequisites: [] },
  { name: "Linear Algebra", code: "MATH302", semester: 3, creditHours: 3, prerequisites: ["MATH101"] },

  { name: "Design and Analysis of Algorithms", code: "CS401", semester: 4, creditHours: 4, prerequisites: ["CS301"] },
  { name: "Operating Systems", code: "CS402", semester: 4, creditHours: 3, prerequisites: ["CS401"] },
  { name: "Software Engineering", code: "CS403", semester: 4, creditHours: 3, prerequisites: ["CS302"] },
  { name: "Theory of Automata", code: "CS404", semester: 4, creditHours: 3, prerequisites: ["CS203"] },
  { name: "Technical Writing", code: "ENG401", semester: 4, creditHours: 2, prerequisites: [] },

  { name: "Computer Networks", code: "CS501", semester: 5, creditHours: 3, prerequisites: ["CS402"] },
  { name: "Web Engineering", code: "CS502", semester: 5, creditHours: 3, prerequisites: ["CS302"] },
  { name: "Artificial Intelligence", code: "CS503", semester: 5, creditHours: 3, prerequisites: ["CS401"] },
  { name: "Human Computer Interaction", code: "CS504", semester: 5, creditHours: 3, prerequisites: [] },
  { name: "Numerical Computing", code: "MATH501", semester: 5, creditHours: 3, prerequisites: ["MATH302"] },

  { name: "Machine Learning", code: "CS601", semester: 6, creditHours: 3, prerequisites: ["CS503"] },
  { name: "Information Security", code: "CS602", semester: 6, creditHours: 3, prerequisites: ["CS501"] },
  { name: "Compiler Construction", code: "CS603", semester: 6, creditHours: 3, prerequisites: ["CS404"] },
  { name: "Mobile Application Development", code: "CS604", semester: 6, creditHours: 3, prerequisites: ["CS502"] },
  { name: "Professional Practices", code: "CS605", semester: 6, creditHours: 2, prerequisites: [] },

  { name: "Cloud Computing", code: "CS701", semester: 7, creditHours: 3, prerequisites: ["CS501"] },
  { name: "Data Mining", code: "CS702", semester: 7, creditHours: 3, prerequisites: ["CS601"] },
  { name: "DevOps", code: "CS703", semester: 7, creditHours: 3, prerequisites: ["CS402"] },
  { name: "Final Year Project I", code: "CS704", semester: 7, creditHours: 3, prerequisites: ["CS403"] },
  { name: "Elective I", code: "CS705", semester: 7, creditHours: 3, prerequisites: [] },
  { name: "Internet of Things", code: "CS706", semester: 7, creditHours: 3, prerequisites: ["CS501"] },

  { name: "Final Year Project II", code: "CS801", semester: 8, creditHours: 3, prerequisites: ["CS704"] },
  { name: "Cyber Security", code: "CS802", semester: 8, creditHours: 3, prerequisites: ["CS602"] },
  { name: "Deep Learning", code: "CS803", semester: 8, creditHours: 3, prerequisites: ["CS601"] },
  { name: "Blockchain Fundamentals", code: "CS804", semester: 8, creditHours: 3, prerequisites: ["CS501"] },
  { name: "Elective II", code: "CS805", semester: 8, creditHours: 3, prerequisites: [] },
  { name: "Software Quality Assurance", code: "CS806", semester: 8, creditHours: 3, prerequisites: ["CS403"] },
];

async function seed() {
  await connectDB();
  const session = getSession();
  try {
    await session.run("MATCH (n) DETACH DELETE n");
    await session.run("CREATE CONSTRAINT course_code IF NOT EXISTS FOR (c:Course) REQUIRE c.code IS UNIQUE");

    for (const c of courses) {
      await session.run(
        `MERGE (c:Course {code: $code}) SET c.name = $name, c.semester = $semester, c.creditHours = $creditHours`,
        { name: c.name, code: c.code, semester: c.semester, creditHours: c.creditHours }
      );
    }

    for (const c of courses) {
      for (const p of c.prerequisites) {
        await session.run(
          `MATCH (c:Course {code: $c}), (p:Course {code: $p}) MERGE (c)-[:PREREQUISITE]->(p)`,
          { c: c.code, p }
        );
      }
    }

    console.log(`Seed done: ${courses.length} courses`);
  } catch (e) {
    console.error("Seed failed:", e);
  } finally {
    await session.close();
    await closeDB();
  }
}

seed();
