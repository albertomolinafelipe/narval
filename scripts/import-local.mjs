import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { request } from "node:http";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";

const [, , dump, media] = process.argv;
const key = readFileSync(".secrets", "utf8").match(
  /^HASURA_GRAPHQL_ADMIN_SECRET\s*=\s*['"]?([^'"\s]+)/m,
)[1];

// Pin admin traffic to loopback regardless of DNS, cloud links or web settings.
async function local(service, path, body, admin = true) {
  const payload = body && new Response(body);
  const bytes = payload && Buffer.from(await payload.arrayBuffer());
  return new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "127.0.0.1",
        port: 1337,
        path: `/v1${path}`,
        method: body ? "POST" : "GET",
        headers: {
          host: `local.${service}.local.nhost.run`,
          ...(admin && { "x-hasura-admin-secret": key }),
          ...(bytes && {
            "content-type":
              body instanceof FormData
                ? payload.headers.get("content-type")
                : "application/json",
            "content-length": bytes.length,
          }),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () =>
          resolve({ status: res.statusCode, data: Buffer.concat(chunks) }),
        );
        res.on("error", reject);
      },
    );
    req.on("error", reject);
    req.end(bytes);
  });
}
async function graphql(query, variables = {}) {
  const { status, data } = await local(
    "graphql",
    "",
    JSON.stringify({ query, variables }),
  );
  assert.equal(status, 200);
  const result = JSON.parse(data);
  if (result.errors) throw Error(result.errors[0].message);
  return result.data;
}

// Read one COPY block as data. Never execute a dump or restore roles, sessions or users.
const sql = gunzipSync(readFileSync(dump)).toString();
const [, columns, records] = sql.match(
  /^COPY public\.startups \(([^)]+)\) FROM stdin;\n([\s\S]*?)\n\\\.$/m,
);
const fields = columns.split(", ");
const allowed = new Set(
  `id name tagline description about video_url milestones website verified_domain logo_url stage industry team_size location founded_year tech_stack banner_image product_links founders gallery product_status features linkedin twitter github instagram is_raising current_round funding_ask funding_use is_hiring open_roles contributing_text contact_general contact_funding contact_talent profile_setup verified created_at updated_at instagram_verified`.split(
    " ",
  ),
);
const bools = new Set([
  "profile_setup",
  "verified",
  "instagram_verified",
  "is_raising",
  "is_hiring",
]);
const files = new Map();
for (const entry of readdirSync(media, {
  recursive: true,
  withFileTypes: true,
})) {
  if (entry.isDirectory()) continue;
  assert(entry.isFile());
  const path = join(entry.parentPath, entry.name);
  const bytes = readFileSync(path);
  assert(
    bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])),
    "Expected JPEG",
  );
  const name = path.slice(join(media, "/").length);
  const hash = createHash("sha256").update(name).update(bytes).digest("hex");
  const id = `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
  files.set(name, { bytes, id });
}
const assets = [];
const startups = records.split("\n").map((line) => {
  const values = line.split("\t");
  assert.equal(values.length, fields.length);
  const row = { claimed: false };
  for (const [i, column] of fields.entries()) {
    if (!allowed.has(column) || !values[i] || values[i] === "\\N") continue;
    const value = values[i].replace(
      /\\([\\nrt])/g,
      (_, c) => ({ n: "\n", r: "\r", t: "\t" })[c] ?? c,
    );
    if (bools.has(column)) row[column] = value === "t";
    else if (["team_size", "founded_year"].includes(column))
      row[column] = Number(value) || null;
    else row[column] = value;
  }
  function reference(url) {
    const prefix = "https://storage.gonarval.com/narval/";
    if (!url?.startsWith(prefix)) return url;
    const file = files.get(decodeURIComponent(url.slice(prefix.length)));
    assert(file, "Missing referenced media");
    assets.push({ startup_id: row.id, file_id: file.id });
    return `nhost://${file.id}`;
  }
  row.logo_url = reference(row.logo_url);
  row.banner_image = reference(row.banner_image);
  row.founders = JSON.parse(row.founders || "[]").map((person) => ({
    ...person,
    photo_url: reference(person.photo_url),
  }));
  row.gallery = JSON.stringify(JSON.parse(row.gallery || "[]").map(reference));
  assert(
    !JSON.stringify(row).includes("storage.gonarval.com"),
    "Unexpected embedded storage link",
  );
  return row;
});
assert(files.size && startups.length);
const existing = await graphql(
  '{ files(where:{bucketId:{_eq:"profiles"}}){id} startups {id} }',
);
const stored = new Set(existing.files.map((f) => f.id));
for (const { id, bytes } of files.values()) {
  if (!stored.has(id)) {
    const form = new FormData();
    form.append("bucket-id", "profiles");
    form.append(
      "metadata[]",
      new Blob([JSON.stringify({ id })], { type: "application/json" }),
      "",
    );
    form.append(
      "file[]",
      new Blob([bytes], { type: "image/jpeg" }),
      `${id}.jpg`,
    );
    const res = await local("storage", "/files", form);
    assert.equal(res.status, 201, "Storage upload failed");
    assert.equal(JSON.parse(res.data).processedFiles[0].id, id);
  }
  const saved = await local("storage", `/files/${id}`);
  assert(
    saved.status === 200 && saved.data.equals(bytes),
    "File verification failed",
  );
}
const pending = startups.filter(
  (s) => !existing.startups.some((old) => old.id === s.id),
);
if (pending.length)
  await graphql(
    `
      mutation Import(
        $rows: [startups_insert_input!]!
        $assets: [startup_assets_insert_input!]!
      ) {
        insert_startups(objects: $rows) {
          affected_rows
        }
        insert_startup_assets(objects: $assets) {
          affected_rows
        }
      }
    `,
    {
      rows: pending,
      assets: assets.filter((a) => pending.some((s) => s.id === a.startup_id)),
    },
  );
console.log(
  `Imported ${pending.length} of ${startups.length} startups; verified ${files.size} images (${assets.length} linked).`,
);
const published = new Set(
  startups.filter((s) => s.profile_setup).map((s) => s.id),
);
const visible = new Set(
  assets.filter((a) => published.has(a.startup_id)).map((a) => a.file_id),
);
for (const { id, bytes } of files.values()) {
  const res = await local("storage", `/files/${id}`, undefined, false);
  if (visible.has(id))
    assert(
      res.status === 200 && res.data.equals(bytes),
      `Public file failed: ${res.status}`,
    );
  else
    assert(
      [403, 404].includes(res.status),
      `Private file returned ${res.status}`,
    );
}
console.log(
  `Verified ${visible.size} public files; ${files.size - visible.size} private.`,
);
