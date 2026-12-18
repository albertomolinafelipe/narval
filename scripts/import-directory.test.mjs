import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
import { spawnSync } from "node:child_process";

function plan(t, logo) {
  const dir = mkdtempSync(join(tmpdir(), "narval-import-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dump = join(dir, "test.sql.gz");
  const media = join(dir, "media");
  mkdirSync(media);
  for (const name of ["published.jpg", "draft.jpg", "unused.jpg"])
    writeFileSync(join(media, name), Buffer.from([255, 216, 255, 217]));
  const prefix = "https://storage.gonarval.com/narval/";
  writeFileSync(
    dump,
    gzipSync(
      [
        "COPY public.startups (id, name, profile_setup, logo_url, gallery, claim_token) FROM stdin;",
        `1\tPublished\tt\t${logo}\t["${prefix}published.jpg"]\tnever-print`,
        `2\tDraft\tf\t${prefix}draft.jpg\t[]\tnever-print`,
        "\\.",
        "",
      ].join("\n"),
    ),
  );
  return spawnSync(
    process.execPath,
    ["scripts/import-directory.mjs", "plan", dump, media],
    { encoding: "utf8", env: {} },
  );
}

test("offline plan omits drafts and orphaned photos and deduplicates references", (t) => {
  const result = plan(t, "https://storage.gonarval.com/narval/published.jpg");
  assert.equal(result.status, 0);
  assert.match(result.stdout, /1 published profiles, 1 of 3 images/);
  assert.doesNotMatch(result.stdout + result.stderr, /never-print/);
});
test("offline plan rejects a missing referenced photo without dumping records", (t) => {
  const result = plan(t, "https://storage.gonarval.com/narval/missing.jpg");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Missing referenced media/);
  assert.doesNotMatch(result.stderr, /never-print/);
});
