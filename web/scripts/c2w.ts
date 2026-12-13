// c2w(concept2webtoon) 러너. 사용: npm run c2w -- <명령> [옵션]   (npm run c2w -- --help)
// 키는 .env 에서만 읽는다(CLI 인자로 받지 않는다). 기본은 dev DB, dry-run.
import { parseCli } from "../src/lib/c2w/cli.ts";

const parsed = parseCli(process.argv.slice(2));
if (!parsed.ok) {
  (parsed.exit ? console.error : console.log)(parsed.message);
  process.exit(parsed.exit);
}
// 인자 검사를 통과한 뒤에만 DB·모델 모듈을 불러온다(prod 가드가 DB 연결보다 먼저)
const { main } = await import("../src/lib/c2w/server/main.ts");
process.exitCode = await main(parsed.opts);
