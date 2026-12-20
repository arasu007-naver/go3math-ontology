import { kgPool } from "@/lib/p2c/server/db";
import type { DirectMdCartoonRepo } from "@/lib/md2cartoon/scriptWriter";

// kg.direct_md_cartoons: '카툰 스크립트 작성' 기록. 처음 쓸 때 한 번 테이블을 보장한다.
const DDL = `
CREATE TABLE IF NOT EXISTS kg.direct_md_cartoons (
  id          BIGSERIAL PRIMARY KEY,
  file_name   TEXT NOT NULL,
  range_title TEXT NOT NULL,
  line_from   INT,
  line_to     INT,
  kind        TEXT NOT NULL CHECK (kind IN ('story','concept')),
  source_md   TEXT NOT NULL,
  script      TEXT,
  model       TEXT,
  cost_usd    NUMERIC(12,6),
  status      TEXT NOT NULL DEFAULT 'writing' CHECK (status IN ('writing','written','failed')),
  error       TEXT,
  actor       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_direct_md_cartoons_file ON kg.direct_md_cartoons (file_name, created_at DESC);
`;

let ready: Promise<void> | null = null;
const ensure = () => (ready ??= Promise.resolve(kgPool("dev").query(DDL)).then(() => undefined).catch((e) => { ready = null; throw e; }));

export function pgDirectMdCartoonRepo(): DirectMdCartoonRepo {
  return {
    async insert(r) {
      await ensure();
      const res = await kgPool("dev").query(
        `INSERT INTO kg.direct_md_cartoons (file_name, range_title, line_from, line_to, kind, source_md, actor) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [r.fileName, r.rangeTitle, r.lineFrom, r.lineTo, r.kind, r.sourceMd, r.actor],
      );
      return Number(res.rows[0].id);
    },
    async complete(id, r) {
      await ensure();
      await kgPool("dev").query(`UPDATE kg.direct_md_cartoons SET status='written', script=$2, model=$3, cost_usd=$4, updated_at=now() WHERE id=$1`, [id, r.script, r.model, r.costUsd]);
    },
    async fail(id, error) {
      await ensure();
      await kgPool("dev").query(`UPDATE kg.direct_md_cartoons SET status='failed', error=$2, updated_at=now() WHERE id=$1`, [id, error]);
    },
  };
}
