import { request } from "../src/lib/graphql/request.ts";
import {
  MyProfileDocument,
  CreateProfileDocument,
  EditProfileDocument,
} from "../src/lib/graphql/generated.ts";
import { createClient } from "@nhost/nhost-js";
import { MemoryStorage } from "@nhost/nhost-js/session";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { graphql, local } from "../../scripts/local-nhost.mjs";

const service = (name) => `http://local.${name}.local.nhost.run:1337`;
const run = crypto.randomUUID();
const emails = [];
const files = [];
async function account(label) {
  const email = `${label}-${run}@example.test`;
  emails.push(email);
  const client = createClient({
    authUrl: service("auth") + "/v1",
    graphqlUrl: service("graphql") + "/v1",
    storageUrl: service("storage") + "/v1",
    storage: new MemoryStorage(),
  });
  await client.auth.signInOTPEmail({ email });
  const inbox = await fetch(service("mailhog") + "/api/v2/messages").then((r) =>
    r.json(),
  );
  const otp = inbox.items
    .find((m) => m.Content.Headers.To.join().includes(email))
    ?.Content.Body.match(/>(\d{6})</)?.[1];
  assert(otp, "Expected a local OTP");
  await client.auth.verifySignInOTPEmail({ email, otp });
  return client;
}
async function query(client, query, variables = {}) {
  const { body } =
    typeof query === "string"
      ? await client.graphql.request({ query, variables })
      : await request(client, query, variables);
  if (body.errors) throw Error(body.errors[0].message);
  return body.data;
}
async function create(client, name) {
  const { insert_startups_one: profile } = await query(
    client,
    CreateProfileDocument,
    { name },
  );
  assert.equal(profile.owner_id, client.getUserSession().user.id);
  assert(profile.claimed && !profile.profile_setup);
  return profile.id;
}
async function upload(client) {
  const image = new File([readFileSync("public/logo.jpeg")], "test.jpg", {
    type: "image/jpeg",
  });
  const { body } = await client.storage.uploadFiles({
    "bucket-id": "profiles",
    "file[]": [image],
  });
  const id = body.processedFiles[0].id;
  files.push(id);
  return id;
}
async function edit(client, id, patch) {
  const { update_startups_by_pk: updated } = await query(
    client,
    EditProfileDocument,
    { id, patch },
  );
  return updated;
}
async function check() {
  const owner = await account("owner");
  const other = await account("visitor");
  const id = await create(owner, run);
  const mine = await query(owner, MyProfileDocument, {
    owner: owner.getUserSession().user.id,
  });
  assert.equal(mine.startups[0].id, id);
  await assert.rejects(create(owner, run + "-duplicate"));
  const { startups } = await query(
    other,
    `{startups(where:{id:{_eq:"${id}"}}){id}}`,
  );
  assert.equal(startups.length, 0);
  await assert.rejects(upload(other));
  const image = await upload(owner);
  const ref = `nhost://${image}`;
  assert.equal(
    (await edit(owner, id, { tagline: "Private", logo_url: ref })).logo_url,
    ref,
  );
  assert.notEqual(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  const preview = await owner.storage.getFile(image);
  assert(preview.body instanceof Blob && preview.body.size > 0);
  await assert.rejects(other.storage.getFile(image));
  await create(other, run + "-other");
  const otherImage = await upload(other);
  await assert.rejects(
    edit(owner, id, { banner_image: `nhost://${otherImage}` }),
  );
  await assert.rejects(
    edit(owner, id, { owner_id: other.getUserSession().user.id }),
  );
  await assert.rejects(edit(owner, id, { verified: true }));
  await assert.rejects(
    edit(owner, id, { gallery: JSON.stringify(Array(5).fill(ref)) }),
  );
  await edit(owner, id, {
    profile_setup: true,
    gallery: JSON.stringify([ref]),
    founders: [{ name: "Owner", photo_url: ref }],
  });
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  assert.equal(await edit(other, id, { tagline: "Unauthorized" }), null);
  await edit(owner, id, { logo_url: null, gallery: "[]" });
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  await edit(owner, id, { founders: [] });
  assert.notEqual(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  console.log(
    "Owner isolation, draft visibility, uploads, publication and removal passed",
  );
}
try {
  await check();
} catch (error) {
  console.error(
    error.message?.slice(0, 200),
    error.status,
    error.body?.error,
    error.body?.errors?.[0]?.message,
    error.stack
      ?.split("\n")
      .filter((l) => l.includes("test-editor"))
      .join("\n"),
  );
  process.exitCode = 1;
} finally {
  for (const id of files)
    await local("storage", "/files/" + id, undefined, true, "DELETE");
  await graphql(
    `mutation Clean($emails:[citext!]!) {delete_startups(where:{name:{_like:"${run}%"}}){affected_rows} deleteUsers(where:{email:{_in:$emails}}){affected_rows}}`,
    { emails },
  );
}
