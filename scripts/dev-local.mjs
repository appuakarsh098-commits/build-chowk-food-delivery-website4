import { spawn } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const database = await PGlite.create();
const server = new PGLiteSocketServer({
  db: database,
  host: "127.0.0.1",
  port: 5432,
  maxConnections: 10,
});
let child;
let interrupted = false;

process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/postgres";
process.env.CHOWK_LOCAL_DB = "true";

function runNode(script, args = []) {
  return new Promise((resolve, reject) => {
    child = spawn(process.execPath, [script, ...args], {
      env: process.env,
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
}

function interrupt() {
  interrupted = true;
  child?.kill("SIGINT");
}

process.on("SIGINT", interrupt);
process.on("SIGTERM", interrupt);

try {
  await server.start();

  const steps = [
    ["node_modules/drizzle-kit/bin.cjs", ["push", "--config=drizzle.config.ts"]],
    ["node_modules/tsx/dist/cli.mjs", ["src/db/seed.ts"]],
    ["node_modules/next/dist/bin/next", ["dev"]],
  ];

  for (const [script, args] of steps) {
    const exitCode = await runNode(script, args);
    if (exitCode !== 0) {
      if (!interrupted) process.exitCode = exitCode;
      break;
    }
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await server.stop();
  await database.close();
}
