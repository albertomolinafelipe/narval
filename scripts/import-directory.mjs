import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";

const [, , mode, dump, media, ...extra] = process.argv;
assert(
  ["plan", "local", "cloud-plan", "cloud-apply"].includes(mode) &&
    !extra.length,
  "Expected one backup and one media directory",
);
const owner = process.env.CUSTODIAN_ID;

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
const referenced = new Map();
const startups = records
  .split("\n")
  .filter((line) => line.split("\t")[fields.indexOf("profile_setup")] === "t")
  .map((line) => {
    const values = line.split("\t");
    assert.equal(values.length, fields.length);
    const row = { claimed: false, owner_id: owner };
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
      if (!url) return url;
      assert(url.startsWith(prefix), "Unknown media origin");
      const file = files.get(decodeURIComponent(url.slice(prefix.length)));
      assert(file, "Missing referenced media");
      referenced.set(file.id, file);
      return file.id;
    }
    const { logo_url, banner_image, gallery } = row;
    row.media = {
      logo: reference(logo_url) || null,
      banner: reference(banner_image) || null,
      gallery: JSON.parse(gallery || "[]").map(reference),
      founders: {},
    };
    delete row.logo_url;
    delete row.banner_image;
    delete row.gallery;
    row.founders = JSON.parse(row.founders || "[]").map(
      ({ photo_url, ...person }, index) => {
        // Repeatable IDs for verification and retries of the same legacy dump.
        const hash = createHash("sha256")
          .update(row.id + ":founder:" + index)
          .digest("hex");
        const id = [
          hash.slice(0, 8),
          hash.slice(8, 12),
          "5" + hash.slice(13, 16),
          "8" + hash.slice(17, 20),
          hash.slice(20, 32),
        ].join("-");
        if (photo_url) row.media.founders[id] = reference(photo_url);
        return { ...person, id };
      },
    );
    assert(
      !JSON.stringify(row).includes("storage.gonarval.com"),
      "Unexpected embedded storage link",
    );
    assert(row.id && row.name && row.profile_setup);
    return row;
  });
assert(files.size && startups.length && referenced.size);
for (const { bytes } of referenced.values())
  assert(bytes.length <= 5242880, "Photo exceeds profiles bucket limit");
console.log(
  `Selected ${startups.length} published profiles, ${referenced.size} of ${files.size} images.`,
);
if (mode === "plan") process.exit(0);
assert(
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(owner),
  "Set CUSTODIAN_ID to the verified administrator UUID",
);

// Never send the cloud secret to a URL obtained from the backup, web config or redirects.
async function cloud(service, path, body, admin = true) {
  const res = await fetch(
    `https://mecxifmqshzzpwiojkwr.${service}.eu-central-1.nhost.run/v1${path}`,
    {
      method: body ? "POST" : "GET",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      body,
      headers: {
        ...(admin && {
          "x-hasura-admin-secret": process.env.NARVAL_CLOUD_ADMIN_SECRET,
        }),
        ...(service === "graphql" && { "content-type": "application/json" }),
      },
    },
  );
  return { status: res.status, data: Buffer.from(await res.arrayBuffer()) };
}
const request =
  mode === "local" ? (await import("./local-nhost.mjs")).local : cloud;
if (request === cloud)
  assert(process.env.NARVAL_CLOUD_ADMIN_SECRET, "Missing cloud secret");
async function graphql(query, variables, admin = true) {
  const { status, data } = await request(
    "graphql",
    "",
    JSON.stringify({ query, variables }),
    admin,
  );
  assert.equal(status, 200, "GraphQL transport failed");
  const result = JSON.parse(data);
  assert(
    !result.errors && result.data,
    "GraphQL operation failed; check schema, permissions and constraints",
  );
  return result.data;
}
const ids = startups.map((s) => s.id);
const existing = await graphql(
  `
    query Preflight(
      $owner: uuid!
      $ids: [uuid!]!
      $names: [String!]!
      $files: [uuid!]!
      $domains: [String!]!
    ) {
      user(id: $owner) {
        emailVerified
        disabled
        isAnonymous
        roles {
          role
        }
      }
      startups(
        where: {
          _or: [
            { id: { _in: $ids } }
            { name: { _in: $names } }
            { verified: { _eq: true }, verified_domain: { _in: $domains } }
          ]
        }
      ) {
        id
        name
        claimed
        owner_id
        profile_setup
      }
      files(where: { id: { _in: $files } }) {
        id
        bucketId
        isUploaded
        mimeType
      }
    }
  `,
  {
    owner,
    ids,
    names: startups.map((s) => s.name),
    files: [...referenced.keys()],
    domains: startups
      .filter((s) => s.verified && s.verified_domain)
      .map((s) => s.verified_domain),
  },
);
const user = existing.user;
assert(
  user?.emailVerified &&
    !user.disabled &&
    !user.isAnonymous &&
    user.roles.some((r) => r.role === "narval_admin"),
  "Custodian must be an active verified narval_admin",
);
for (const row of existing.startups) {
  assert(
    row.owner_id === owner &&
      !row.claimed &&
      row.profile_setup &&
      startups.some((s) => s.id === row.id && s.name === row.name),
    "Profile conflict or ownership changed; inspect before importing",
  );
}
for (const f of existing.files)
  assert(
    f.bucketId === "profiles" && f.isUploaded && f.mimeType === "image/jpeg",
    "Storage ID conflict",
  );
const stored = new Set(existing.files.map((f) => f.id));
const pending = startups.filter(
  (s) => !existing.startups.some((old) => old.id === s.id),
);
console.log(
  `${mode}: ${pending.length} profiles and ${referenced.size - stored.size} files pending.`,
);
if (mode === "cloud-plan") process.exit(0);
assert(
  mode === "local" || process.env.CONFIRM_IMPORT === "gonarval.com",
  "Explicit production confirmation required",
);
for (const { id, bytes } of referenced.values()) {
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
    const res = await request("storage", "/files", form);
    assert.equal(res.status, 201, "Storage upload failed");
    assert.equal(JSON.parse(res.data).processedFiles[0].id, id);
  }
  const saved = await request("storage", "/files/" + id, undefined, false);
  assert(
    saved.status === 200 && saved.data.equals(bytes),
    "Public image verification failed",
  );
}
if (pending.length) {
  const { insert_startups } = await graphql(
    "mutation Import($rows:[startups_insert_input!]!){insert_startups(objects:$rows){affected_rows}}",
    { rows: pending },
  );
  assert.equal(insert_startups.affected_rows, pending.length);
}
const visible = await graphql(
  "query Verify($ids:[uuid!]!){startups(where:{id:{_in:$ids}}){id owner_id claimed profile_setup media founders}}",
  { ids },
  false,
);
assert.equal(visible.startups.length, ids.length);
for (const s of visible.startups) {
  const expected = startups.find((row) => row.id === s.id);
  for (const field of Object.keys(s))
    assert.deepEqual(
      s[field] ?? null,
      expected[field] ?? null,
      "Imported profile mismatch: " + field,
    );
}
console.log(
  `Verified ${visible.startups.length} public profiles and ${referenced.size} byte-identical public images.`,
);
