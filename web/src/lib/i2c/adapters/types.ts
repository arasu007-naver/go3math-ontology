// 어댑터 인터페이스(§8). 공용 타입은 ../types.ts 에 있다.
export type { BindAdapter, BindInput, BindOutput, JevInput, Proposal } from "../types.ts";
import type { JevInput, JevOutput } from "../types.ts";
export interface JevAdapter {
  model: string;
  choose(i: JevInput, signal?: AbortSignal): Promise<JevOutput>;
}
