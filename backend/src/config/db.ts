import neo4j, { Driver, Session } from "neo4j-driver";

let driver: Driver | null = null;

export async function connectDB(): Promise<void> {
  const uri = process.env.DB_URI;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;

  if (!uri || !user || !password) {
    throw new Error("Missing database configuration in environment variables");
  }

  driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

  await driver.verifyConnectivity();
}

export function getSession(): Session {
  if (!driver) {
    throw new Error("Database not connected");
  }
  return driver.session();
}

export async function isDBConnected(): Promise<boolean> {
  if (!driver) return false;
  try {
    const session = driver.session();
    try {
      await session.run("RETURN 1");
      return true;
    } finally {
      await session.close();
    }
  } catch {
    return false;
  }
}

export async function closeDB(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}
