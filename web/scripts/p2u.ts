// p2u(5권 교재 → 2022 개정 교육과정 대단원 재할당) 배치 CLI.
// 사용: npm run p2u -- <run|status|apply> [옵션]   (기본은 dry-run, 실제 실행은 --write)
import { main } from "../src/lib/p2u/server/main.ts";

const code = await main(process.argv.slice(2));
process.exit(code);
