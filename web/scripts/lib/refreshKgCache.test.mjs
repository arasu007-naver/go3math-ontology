import assert from "node:assert/strict";
import net from "node:net";
import { beforeEach, test } from "node:test";
import { refreshKgCache } from "./refreshKgCache.mjs";

beforeEach(() => {
  for (const k of ["REDIS_HOST", "REDIS_URL", "REDIS_PORT", "REDIS_PASSWORD", "REDIS_DB", "REDIS_KEY_PREFIX"]) delete process.env[k];
});

test("Redis 설정이 없으면 직접 누르라고 안내한다", async () => {
  const lines = [];
  assert.equal(await refreshKgCache((l) => lines.push(l)), false);
  assert.match(lines.join("\n"), /Cache KG/);
});

test("Redis 에 닿지 못하면 던지지 않고 안내한다", async () => {
  process.env.REDIS_HOST = "127.0.0.1";
  process.env.REDIS_PORT = "1";
  const lines = [];
  assert.equal(await refreshKgCache((l) => lines.push(l)), false);
  assert.match(lines.join("\n"), /비우지 못했습니다.*Cache KG/);
});

test("Redis 가 있으면 버전 키를 올리고 연결을 닫는다", async () => {
  // 필요한 명령만 답하는 작은 RESP 서버
  const commands = [];
  const server = net.createServer((socket) => {
    socket.on("data", (buf) => {
      const parts = buf.toString().split("\r\n");
      for (let i = 0; i < parts.length; ) {
        if (!parts[i].startsWith("*")) { i++; continue; }
        const n = Number(parts[i].slice(1));
        const args = Array.from({ length: n }, (_, k) => parts[i + 2 + k * 2]);
        i += 1 + n * 2;
        const name = args[0].toLowerCase();
        commands.push([name, ...args.slice(1)]);
        if (name === "info") socket.write("$17\r\nredis_version:7.0\r\n");
        else if (name === "ping") socket.write("+PONG\r\n");
        else if (name === "incr") socket.write(":4\r\n");
        else if (name === "get") socket.write("$1\r\n3\r\n");
        else if (name === "scan") socket.write("*2\r\n$1\r\n0\r\n*0\r\n");
        else if (name === "quit") socket.end("+OK\r\n");
        else socket.write("+OK\r\n");
      }
    });
    socket.on("error", () => {});
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    process.env.REDIS_HOST = "127.0.0.1";
    process.env.REDIS_PORT = String(server.address().port);
    process.env.REDIS_KEY_PREFIX = "test:kg";
    assert.equal(await refreshKgCache(() => {}), true);
    assert.ok(commands.some(([name, key]) => name === "incr" && key === "test:kg:ver"));
    assert.ok(commands.some(([name]) => name === "quit"));
  } finally {
    await new Promise((r) => server.close(r));
  }
});
