// 접속(§3)은 p2c 와 같다: .env 에서만 읽고, dev 가 기본, prod 는 KG_DATABASE_URL_PROD 가 있어야 한다. MariaDB 는 쓰지 않는다.
export { kgPool, kgConnection, closeAll, type Env } from "../../p2c/server/db.ts";
