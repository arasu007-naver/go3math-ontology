import { createJevChooser, type JevOpts } from "../../p2c/adapters/jev.ts";
import { jevBody } from "../prompt.ts";
import type { JevInput } from "../types.ts";
import type { JevAdapter } from "./types.ts";

// JEV 판정(§6): p2c JEV 호출기(재시도·옵션 밖 1회 재요청·키 처리)를 재사용하고 요청 본문만 i2c 로 바꾼다.
export function createJevAdapter(opts: JevOpts = {}): JevAdapter {
  return createJevChooser<JevInput>({ ...opts, body: (model, i) => jevBody(model, i.item, i.proposals) });
}
