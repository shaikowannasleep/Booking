const { test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./sever");

test("serves the message as plain text and returns 404 for unknown routes", async () => {
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const message = "<b>booking</b>";
    const response = await fetch(`${base}/api/${encodeURIComponent(message)}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/plain/);
    assert.equal(await response.text(), `Here is your message:  ${message}`);
    assert.equal((await fetch(`${base}/missing`)).status, 404);
  } finally {
    await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  }
});
