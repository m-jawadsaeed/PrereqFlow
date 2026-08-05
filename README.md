# CourseGraph

BSCS Course Prerequisite System — Graph-based prerequisite tracking using CognoDB.

## Features

- 42 BSCS courses across 8 semesters with realistic prerequisite chains
- Semester-by-semester flow with locked/unlocked states
- Mark courses complete — prerequisites unlock automatically
- Multi-hop prerequisite traversal — finds all transitive dependencies
- Shortest path between any two courses
- Pending courses from previous semesters shown when navigating

## Architecture

```
Frontend (React + TypeScript + Vite + Tailwind CSS)
        ↓ Axios
Backend (Express + TypeScript)
        ↓ neo4j-driver (Cypher queries)
CognoDB (Graph Database)
```

## Folder Structure

```
CourseGraph/
├── backend/
│   ├── src/
│   │   ├── config/db.ts
│   │   ├── controllers/course.controller.ts
│   │   ├── routes/course.routes.ts
│   │   ├── services/course.service.ts
│   │   ├── seed/index.ts
│   │   ├── types/index.ts
│   │   └── index.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── components/index.tsx
    │   ├── hooks/useApi.ts
    │   ├── pages/
    │   │   ├── HomePage.tsx
    │   │   ├── FlowPage.tsx
    │   │   └── CourseDetailPage.tsx
    │   ├── services/api.ts
    │   ├── types/index.ts
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── package.json
    └── vite.config.ts
```

## Graph Data Model

```mermaid
graph LR
    C2[CS201] -->|PREREQUISITE| C1[CS101]
    C3[CS301] -->|PREREQUISITE| C2[CS201]
    C4[CS401] -->|PREREQUISITE| C3[CS301]
    C5[CS503] -->|PREREQUISITE| C4[CS401]
    C6[CS601] -->|PREREQUISITE| C5[CS503]
```

Direction: `(Course)-[:PREREQUISITE]->(Prerequisite)` means "Course requires Prerequisite".

| Node | Properties |
|------|-----------|
| Course | name, code, semester, creditHours |

| Relationship | From | To | Meaning |
|-------------|------|-----|---------|
| PREREQUISITE | Course | Course | From requires To |

## Cypher Queries

### Get All Courses with Prerequisites

```cypher
MATCH (c:Course)
OPTIONAL MATCH (c)-[:PREREQUISITE]->(pre:Course)
OPTIONAL MATCH (dep)-[:PREREQUISITE]->(c)
RETURN c, collect(DISTINCT pre) AS prereqs, collect(DISTINCT dep) AS deps
```

Single hop — returns each course with its direct prerequisites and dependents.

### Multi-hop Prerequisite Traversal

```cypher
MATCH (c:Course {code: $code})
MATCH path = (c)-[:PREREQUISITE*2..]->(prereq:Course)
RETURN DISTINCT prereq
ORDER BY prereq.semester, prereq.code
```

Finds ALL transitive prerequisites (2+ hops). Example: CS601 (Machine Learning) depends on CS101 (Programming Fundamentals) through the chain CS601→CS503→CS401→CS301→CS201→CS101. This is impossible with a single SQL JOIN — it requires recursive CTEs.

### Shortest Path Between Two Courses

```cypher
MATCH (a:Course {code: $from}), (b:Course {code: $to})
MATCH path = (b)-[:PREREQUISITE*1..8]->(a)
RETURN [n IN nodes(path) | n] AS nodes
LIMIT 1
```

Finds shortest prerequisite chain between any two courses. The relationship direction is `(dependent)-[:PREREQUISITE]->(prerequisite)`, so to find path FROM CS101 TO CS601, we traverse FROM CS601 TO CS101 and reverse the results.

Example: CS101 → CS201 → CS301 → CS401 → CS503 → CS601

In SQL this requires recursive CTEs with path tracking and cycle detection — extremely awkward.

### Seed: Create Course Nodes

```cypher
MERGE (c:Course {code: $code})
SET c.name = $name, c.semester = $semester, c.creditHours = $creditHours
```

### Seed: Create Prerequisite Edges

```cypher
MATCH (c:Course {code: $c}), (p:Course {code: $p})
MERGE (c)-[:PREREQUISITE]->(p)
```

## Prerequisite Chain

```
Programming Fundamentals (Sem 1)
    → Object Oriented Programming (Sem 2)
        → Data Structures (Sem 3)
            → Algorithms (Sem 4)
                → Operating Systems (Sem 4)
                    → Computer Networks (Sem 5)
                → Artificial Intelligence (Sem 5)
                    → Machine Learning (Sem 6)
                        → Deep Learning (Sem 8)
                        → Data Mining (Sem 7)
            → Database Systems (Sem 3)
                → Software Engineering (Sem 4)
                    → Final Year Project I (Sem 7)
                        → Final Year Project II (Sem 8)
                → Web Engineering (Sem 5)
                    → Mobile Application Development (Sem 6)
        → Theory of Automata (Sem 4)
            → Compiler Construction (Sem 6)
    → Digital Logic Design (Sem 2)
        → Computer Organization (Sem 3)
Computer Networks (Sem 5)
    → Information Security (Sem 6)
        → Cyber Security (Sem 8)
    → Cloud Computing (Sem 7)
    → Blockchain Fundamentals (Sem 8)
    → DevOps (Sem 7)
```

## Setup

### CognoDB

1. Visit [console.cognodb.com](https://console.cognodb.com)
2. Create a free account
3. Create a free (c0) instance
4. Copy the connection URI, username, and password

### Environment

Create `backend/.env`:

```
PORT=5000
DB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
DB_USER=cognodb
DB_PASSWORD=your-password
```

### Install & Run

```bash
# Install dependencies
cd backend && npm install
cd frontend && npm install

# Seed the database (creates 42 courses + prerequisite edges)
cd backend && npm run seed

# Start backend
cd backend && npm run dev

# Start frontend (in separate terminal)
cd frontend && npm run dev
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/courses | All courses with prerequisites + dependents |
| GET | /api/courses/:id | Single course with prerequisites + dependents |
| GET | /api/courses/transitive-prereqs/:courseCode | All transitive prerequisites (multi-hop) |
| GET | /api/courses/shortest-path?from=X&to=Y | Shortest path between two courses |
| GET | /api/health | Health check |

## Why Graph Database?

### SQL approach — recursive CTEs

```sql
-- Multi-hop: find all transitive prerequisites
WITH RECURSIVE prereqs AS (
  SELECT id, name, code, semester FROM courses WHERE code = 'CS601'
  UNION
  SELECT c.id, c.name, c.code, c.semester
  FROM courses c
  JOIN prerequisites p ON c.id = p.course_id
  JOIN prereqs pr ON p.prerequisite_id = pr.id
)
SELECT * FROM prereqs;

-- Shortest path: recursive CTE with path tracking + cycle detection
WITH RECURSIVE paths AS (
  SELECT id, code, ARRAY[id] AS path, 1 AS depth
  FROM courses WHERE code = 'CS101'
  UNION
  SELECT c.id, c.code, p.path || c.id, p.depth + 1
  FROM courses c
  JOIN prerequisites pr ON c.id = pr.course_id
  JOIN paths p ON pr.prerequisite_id = p.id
  WHERE NOT c.id = ANY(p.path) AND p.depth < 10
)
SELECT code, path, depth FROM paths
WHERE code = 'CS601' ORDER BY depth LIMIT 1;
```

Problems:
- Recursive CTEs are slow for deep chains
- Multiple self-joins for relationships
- Shortest path requires manual path tracking and cycle detection
- Schema changes when adding new relationship types

### Cypher approach

```cypher
-- Multi-hop: 2 lines
MATCH (c:Course {code: $code})-[:PREREQUISITE*2..]->(prereq:Course)
RETURN DISTINCT prereq

-- Shortest path: 3 lines
MATCH (a:Course {code: $from}), (b:Course {code: $to})
MATCH path = (b)-[:PREREQUISITE*1..8]->(a)
RETURN [n IN nodes(path) | n.code] AS chain
```

Advantages:
- **Native traversal**: O(1) per hop using index-free adjacency
- **Flexible relationships**: Add new relationship types without schema changes
- **Intuitive modeling**: Graph structure mirrors real-world prerequisite chains
- **Performance**: Multi-hop queries are instant regardless of graph size
- **No recursive CTEs**: Variable-length patterns handle traversal natively
- **No cycle detection needed**: Graph engine handles it internally
