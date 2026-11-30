import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

 test("model timeout returns manual review with no draft", async () => {
  const port = 3100 + Math.floor(Math.random() * 1000);
  const server = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL(".", import.meta.url),
    env: { ...process.env, PORT: String(port) },
    stdio: "ignore",
  });
  try {
    let ready = false;
    for (let attempt = 0; attempt < 75; attempt += 1) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        ready = true;
        break;
      } catch {
        if (server.exitCode !== null) break;
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    }
    assert.equal(ready, true, "server should start");
    const response = await fetch(`http://127.0.0.1:${port}/api/triage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "[timeout]" }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "manual_review", topic: null, draft: null });
  } finally {
    server.kill();
  }
});
