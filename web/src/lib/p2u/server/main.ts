import pg from "pg";
import { parseArgs } from "node:util";
import { executeApprovedApply } from "./applyExec.ts";
import { runP2uClassification } from "./runner.ts";
import { listReviews } from "./store.ts";

function makePool() {
  const conn = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
  return new pg.Pool(
    conn
      ? { connectionString: conn }
      : {
          host: process.env.PGHOST,
          port: Number(process.env.PGPORT || 5432),
          database: process.env.PGDATABASE,
          user: process.env.PGUSER,
          password: process.env.PGPASSWORD,
        }
  );
}

export async function main(argv: string[]): Promise<number> {
  const cmd = argv[0];
  if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log(
      [
        "사용법: npm run p2u -- <run|status|apply> [옵션]",
        "  run    [--unit=L4-HCM2-01,L4-HCM2-02] [--book=증명수학] [--limit=N] [--only-unreviewed] [--concurrency=4] [--write]",
        "  status [--subject=L4-HCM2-]",
        "  apply  [--subject=L4-HCM2-] [--write]",
      ].join("\n")
    );
    return 0;
  }

  const { values } = parseArgs({
    args: argv.slice(1),
    options: {
      unit: { type: "string" },
      book: { type: "string" },
      subject: { type: "string" },
      limit: { type: "string" },
      concurrency: { type: "string" },
      "only-unreviewed": { type: "boolean", default: false },
      write: { type: "boolean", default: false },
    },
    allowPositionals: true,
  });

  const pool = makePool();
  try {
    if (cmd === "run") {
      const summary = await runP2uClassification(pool, {
        unitIds: values.unit ? values.unit.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
        books: values.book ? values.book.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
        limit: values.limit ? Number(values.limit) : undefined,
        onlyUnreviewed: Boolean(values["only-unreviewed"]),
        concurrency: values.concurrency ? Number(values.concurrency) : 4,
        dryRun: !values.write,
        onProgress: (m) => console.log(m),
      });
      console.log(JSON.stringify(summary, null, 2));
      return 0;
    }

    if (cmd === "status") {
      const res = await listReviews(pool, { subjectPrefix: values.subject, limit: 1 });
      console.log(JSON.stringify(res.summary, null, 2));
      return 0;
    }

    if (cmd === "apply") {
      const summary = await executeApprovedApply(pool, {
        subjectPrefix: values.subject,
        dryRun: !values.write,
        actor: "cli",
      });
      console.log(JSON.stringify(summary, null, 2));
      return 0;
    }

    console.error(`알 수 없는 명령: ${cmd}`);
    return 1;
  } finally {
    await pool.end();
  }
}
