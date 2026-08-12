import { createClient } from "@libsql/client";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { applyMigrations } from "../migrate";

let dir: string;
let client: ReturnType<typeof createClient>;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "dashboard-integrity-"));
  client = createClient({ url: "file:" + join(dir, "test.db") });
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
});

async function legacy() {
  const source = readFileSync(new URL("../migrations/0000_equal_the_leader.sql", import.meta.url), "utf8");
  for (const stmt of source.split("--> statement-breakpoint")) await client.execute(stmt.trim());
}
async function count(table: string) {
  return Number((await client.execute("SELECT count(*) AS n FROM " + table)).rows[0].n);
}

describe("database integrity migration", () => {
  it("fresh and repeated startup enforce constraints and keep migration history", async () => {
    await applyMigrations(client);
    await applyMigrations(client);
    expect(await count("__drizzle_migrations")).toBe(2);
    expect((await client.execute("PRAGMA foreign_keys")).rows[0].foreign_keys).toBe(1);
    await client.execute("INSERT INTO users(username) VALUES ('alice'),(NULL),(NULL),('Alice')");
    await expect(client.execute("INSERT INTO users(username) VALUES ('alice')")).rejects.toThrow();
    await expect(client.execute("INSERT INTO posts(user_id) VALUES (9999)")).rejects.toThrow();
    await client.execute("INSERT INTO posts(user_id) VALUES (1),(NULL)");
    await client.execute("INSERT INTO comments(post_id) VALUES (1)");
    await client.execute("INSERT INTO albums(user_id) VALUES (1)");
    await client.execute("INSERT INTO photos(album_id) VALUES (1)");
    await client.execute("INSERT INTO todos(user_id) VALUES (1)");
    await client.execute("DELETE FROM users WHERE id=1");
    for (const table of ["comments", "albums", "photos", "todos"]) expect(await count(table)).toBe(0);
    expect(await count("posts")).toBe(1);
    expect((await client.execute("PRAGMA foreign_key_check")).rows).toEqual([]);
  });

  it("upgrades a legacy database preserving rows, settings, and deleted-ID high water marks", async () => {
    await legacy();
    await client.execute("INSERT INTO users(id, username) VALUES (3,'existing')");
    await client.execute("INSERT INTO posts(id,user_id,title,body) VALUES (8,3,'title','body'),(99,3,'gone','gone')");
    await client.execute("DELETE FROM posts WHERE id=99");
    await client.execute("INSERT INTO comments(id,post_id,name,email,body) VALUES (5,8,'name','email','body')");
    await client.execute("INSERT INTO settings(key,value) VALUES ('custom','unchanged')");
    const before = await Promise.all(["users","posts","comments","settings"].map(table => client.execute("SELECT * FROM " + table)));
    await applyMigrations(client);
    await applyMigrations(client);
    const after = await Promise.all(["users","posts","comments","settings"].map(table => client.execute("SELECT * FROM " + table)));
    expect(after.map(r => r.rows)).toEqual(before.map(r => r.rows));
    expect(Number((await client.execute("INSERT INTO posts(user_id) VALUES (3) RETURNING id")).rows[0].id)).toBe(100);
    expect(await count("__drizzle_migrations")).toBe(2);
  });

  it.each(["orphan", "duplicate"])("rolls back without changing legacy rows on %s", async defect => {
    await legacy();
    await client.execute("INSERT INTO users(username) VALUES ('alice')");
    if (defect === "orphan") await client.execute("INSERT INTO posts(user_id,title,body) VALUES (999,'a','b')");
    else await client.execute("INSERT INTO users(username) VALUES ('alice')");
    const before = await Promise.all(["users","posts"].map(table => client.execute("SELECT * FROM " + table)));
    await expect(applyMigrations(client)).rejects.toThrow();
    const after = await Promise.all(["users","posts"].map(table => client.execute("SELECT * FROM " + table)));
    expect(after.map(r => r.rows)).toEqual(before.map(r => r.rows));
    expect((await client.execute("SELECT name FROM sqlite_master WHERE name LIKE '__integrity_%' OR name LIKE '__new_%' OR name='__drizzle_migrations'")).rows).toEqual([]);
    expect((await client.execute("PRAGMA foreign_key_list(posts)")).rows).toEqual([]);
  });
});
