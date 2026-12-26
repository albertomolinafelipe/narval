import { adminRequest } from "../src/lib/graphql/admin.ts";
import {
  AdminDirectoryDocument,
  SetInstagramVerifiedDocument,
  TransferStartupDocument,
} from "../src/lib/graphql/admin-generated.ts";
import { request } from "../src/lib/graphql/request.ts";
import {
  MyProfileDocument,
  MyInstagramRequestDocument,
  RequestInstagramVerificationDocument,
  VerifyStartupDomainDocument,
  CreateProfileDocument,
  EditProfileDocument,
  EditUnclaimedDocument,
} from "../src/lib/graphql/generated.ts";
import { createClient } from "@nhost/nhost-js";
import { MemoryStorage } from "@nhost/nhost-js/session";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { graphql, local } from "../../scripts/local-nhost.mjs";

const service = (name) => `http://local.${name}.local.nhost.run:1337`;
const run = crypto.randomUUID();
const domain = `co-${run}.test`;
const emails = [];
const files = [];
async function account(label) {
  const email = `${label}-${run}@${domain}`;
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
  assert.equal(profile.early_adopter, null);
  return profile.id;
}
async function upload(client, startupId) {
  const image = new File(
    [readFileSync("public/logo.jpeg")],
    `${startupId}.jpg`,
    {
      type: "image/jpeg",
    },
  );
  const { body } = await client.storage.uploadFiles({
    "bucket-id": "profiles",
    "file[]": [image],
  });
  const id = body.processedFiles[0].id;
  files.push(id);
  return id;
}
function editVariables(id, { media, ...patch }) {
  return { id, patch, ...(media && { append: { media } }) };
}
async function edit(client, id, patch) {
  const { update_startups_by_pk: updated } = await query(
    client,
    EditProfileDocument,
    editVariables(id, patch),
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
  await assert.rejects(upload(other, id));
  await assert.rejects(upload(owner));
  const image = await upload(owner, id);
  const ref = image;
  const empty = { logo: null, banner: null, gallery: [], founders: {} };
  assert.deepEqual(mine.startups[0].media, empty);
  for (const media of [
    { logo: ref },
    { ...empty, extra: null },
    { ...empty, gallery: [null] },
    { ...empty, founders: { [run]: ref } },
  ])
    await assert.rejects(
      query(owner, EditProfileDocument, { id, patch: { media } }),
    );
  const person = { id: run, name: "Owner" };
  await assert.rejects(edit(owner, id, { founders: [person, person] }));
  assert.equal(
    (await edit(owner, id, { tagline: "Private", media: { logo: ref } })).media
      .logo,
    ref,
  );
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  const preview = await owner.storage.getFile(image);
  assert(preview.body instanceof Blob && preview.body.size > 0);
  assert((await other.storage.getFile(image)).body.size > 0);
  await assert.rejects(adminRequest(other, AdminDirectoryDocument, {}));
  await assert.rejects(edit(owner, id, { instagram_verified: true }));
  const admin = await account("custodian");
  const custodian = admin.getUserSession().user.id;
  await graphql(
    'mutation Grant($id:uuid!){insertAuthUserRole(object:{userId:$id,role:"narval_admin"}){id}}',
    { id: custodian },
  );
  await admin.refreshSession(0);
  assert(admin.getUserSession().user.roles.includes("narval_admin"));
  const directory = () => adminRequest(admin, AdminDirectoryDocument, {});
  assert(!(await directory()).startups.some((s) => s.id === id));
  const otherId = await create(other, run + "-other");
  await assert.rejects(upload(other, id));
  const otherImage = await upload(other, otherId);
  const website = "https://WWW." + domain.toUpperCase() + "/about";
  const verifyDomain = async (client, id, expected = website) =>
    (
      await query(client, VerifyStartupDomainDocument, {
        id,
        website: expected,
      })
    ).verify_startup_domain;
  for (const invalid of [
    "other.test",
    "sub." + domain,
    "https://other.test@" + domain,
    domain + ":8080",
  ]) {
    await edit(owner, id, { website: invalid });
    assert.deepEqual(await verifyDomain(owner, id, invalid), []);
  }
  await edit(owner, id, { website });
  assert.deepEqual(await verifyDomain(other, id), []);
  assert.deepEqual(await verifyDomain(owner, id, domain), []);
  const setVerified = (value) =>
    graphql(
      "mutation SetEmailVerified($id:uuid!, $value:Boolean!){updateUser(pk_columns:{id:$id},_set:{emailVerified:$value}){id}}",
      { id: owner.getUserSession().user.id, value },
    );
  await setVerified(false);
  assert.deepEqual(await verifyDomain(owner, id), []);
  await setVerified(true);
  const [verified] = await verifyDomain(owner, id);
  assert.equal(verified.verified_domain, domain);
  assert.equal(verified.verified, true);
  await edit(other, otherId, { website });
  await assert.rejects(verifyDomain(other, otherId));
  const cleared = await edit(owner, id, { website: "changed.test" });
  assert.equal(cleared.verified, false);
  assert.equal(cleared.verified_domain, null);
  assert.deepEqual(await verifyDomain(owner, id), []);
  assert.equal((await verifyDomain(other, otherId))[0].verified_domain, domain);
  await assert.rejects(edit(owner, id, { media: { banner: otherImage } }));
  await assert.rejects(
    edit(owner, id, { owner_id: other.getUserSession().user.id }),
  );
  await assert.rejects(edit(owner, id, { verified: true }));
  await assert.rejects(edit(owner, id, { early_adopter: { position: 1 } }));
  await assert.rejects(
    edit(owner, id, { first_published_at: "2000-01-01T00:00:00Z" }),
  );
  await assert.rejects(
    query(
      owner,
      "mutation { insert_early_adopters_one(object:{position:1}) {position} }",
    ),
  );
  await assert.rejects(
    edit(owner, id, { media: { gallery: Array(5).fill(ref) } }),
  );
  await edit(owner, id, {
    profile_setup: true,
    media: { gallery: [ref], founders: { [run]: ref } },
    founders: [person],
  });
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  assert.equal(await edit(other, id, { tagline: "Unauthorized" }), null);
  const remaining = await edit(owner, id, {
    media: { logo: null, gallery: [] },
  });
  assert.deepEqual(remaining.media, { ...empty, founders: { [run]: ref } });
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  const { insert_startups_one: shell } = await graphql(
    "mutation Shell($row:startups_insert_input!){insert_startups_one(object:$row){id}}",
    {
      row: {
        name: run + "-shell",
        owner_id: custodian,
        profile_setup: true,
        media: { ...empty, logo: ref },
      },
    },
  );
  await edit(owner, id, { founders: [], media: { founders: {} } });
  assert.equal(
    (await local("storage", "/files/" + image, undefined, false)).status,
    200,
  );
  const instagram = "https://instagram.com/example";
  await edit(owner, id, { instagram });
  const ask = async (client, startup = id, handle = instagram) =>
    (
      await query(client, RequestInstagramVerificationDocument, {
        id: startup,
        instagram: handle,
      })
    ).request_instagram_verification;
  const pending = async (client) =>
    (await query(client, MyInstagramRequestDocument, { id }))
      .pending_instagram_requests;
  const review = async (
    requestId,
    handle = instagram,
    verified = true,
    startup = id,
  ) =>
    (
      await adminRequest(admin, SetInstagramVerifiedDocument, {
        id: startup,
        instagram: handle,
        verified,
        requestId,
      })
    ).review_instagram;
  const adminPending = async () =>
    (await directory()).pending_instagram_requests.find(
      (r) => r.startup_id === id,
    );
  assert.deepEqual(await ask(other), []);
  assert.deepEqual(await ask(owner, id, "stale"), []);
  assert.deepEqual(await review(null), []);
  const [challenge] = await ask(owner);
  assert.match(challenge.code, /^NRV-[0-9]{6}$/);
  assert.deepEqual(await ask(owner), [challenge]);
  assert.deepEqual(await pending(owner), [challenge]);
  assert.deepEqual(await pending(other), []);
  const anonymous = await local(
    "graphql",
    "",
    JSON.stringify({ query: "{pending_instagram_requests {code}}" }),
    false,
  );
  assert(JSON.parse(anonymous.data).errors?.length);
  const first = await adminPending();
  assert.equal(first.code, challenge.code);
  await assert.rejects(
    query(owner, SetInstagramVerifiedDocument, {
      id,
      instagram,
      verified: true,
      requestId: first.request_id,
    }),
  );
  assert.deepEqual(await review(first.request_id, "stale"), []);
  assert.deepEqual(await review(crypto.randomUUID()), []);
  await edit(owner, id, { instagram: "https://instagram.com/changed" });
  await edit(owner, id, { instagram });
  assert.deepEqual(await pending(owner), []);
  await ask(owner);
  assert.deepEqual(await review(first.request_id), []);
  const current = await adminPending();
  assert.deepEqual(await review(current.request_id), [{ id }]);
  assert.deepEqual(await review(current.request_id), []);
  assert.deepEqual(await pending(owner), []);
  assert.deepEqual(await ask(owner), []);
  assert(
    (await directory()).startups.find((s) => s.id === id).instagram_verified,
  );
  assert.deepEqual(await review(null, instagram, false), [{ id }]);
  await ask(owner);
  await review((await adminPending()).request_id);
  await edit(owner, id, { instagram: "different" });
  assert.equal(
    (await directory()).startups.find((s) => s.id === id).instagram_verified,
    false,
  );
  const recipient = await account("recipient");
  const target = recipient.getUserSession().user.id;
  const editShell = async (client, patch) => {
    const result = await query(
      client,
      EditUnclaimedDocument,
      editVariables(shell.id, patch),
    );
    return result.update_startups.returning;
  };
  // No personal startup is needed. A second admin can edit but not transfer.
  assert.deepEqual(await editShell(other, { tagline: "Denied" }), []);
  assert.equal(await edit(admin, id, { tagline: "Claimed" }), null);
  await assert.rejects(edit(admin, shell.id, { profile_setup: false }));
  await assert.rejects(editShell(admin, { claimed: true }));
  await assert.rejects(editShell(admin, { owner_id: target }));
  await assert.rejects(editShell(admin, { verified: true }));
  const [changed] = await editShell(admin, { tagline: "Admin edit" });
  assert.equal(changed.tagline, "Admin edit");
  assert.equal(changed.owner_id, custodian);
  assert.equal(changed.claimed, false);
  await editShell(admin, { website, instagram });
  assert.deepEqual(await ask(admin, shell.id), []);
  assert.deepEqual(await review(null, instagram, true, shell.id), [
    { id: shell.id },
  ]);
  assert.deepEqual(await review(null, instagram, false, shell.id), [
    { id: shell.id },
  ]);
  assert.deepEqual(await verifyDomain(admin, shell.id), []);
  const adminImage = await upload(admin, shell.id);
  const secondId = other.getUserSession().user.id;
  const { insertAuthUserRole: grant } = await graphql(
    'mutation Grant($id:uuid!){insertAuthUserRole(object:{userId:$id,role:"narval_admin"}){id}}',
    { id: secondId },
  );
  await other.refreshSession(0);
  assert.deepEqual(
    (
      await adminRequest(other, TransferStartupDocument, {
        id: shell.id,
        recipient: target,
      })
    ).transfer_startup,
    [],
  );
  await assert.rejects(editShell(other, { media: { banner: adminImage } }));
  await assert.rejects(editShell(other, { media: { banner: otherImage } }));
  const scoped = await upload(other, shell.id);
  const [withImage] = await editShell(other, {
    media: { banner: scoped },
  });
  const award = withImage.early_adopter;
  assert.equal(withImage.media.banner, scoped);
  assert.equal(withImage.media.logo, ref);
  assert.equal(withImage.owner_id, custodian);
  await graphql("mutation Revoke($id:uuid!){deleteAuthUserRole(id:$id){id}}", {
    id: grant.id,
  });
  assert.deepEqual(await editShell(other, { tagline: "Revoked" }), []);
  const transfer = (startup, to) =>
    adminRequest(admin, TransferStartupDocument, {
      id: startup,
      recipient: to,
    });
  assert.deepEqual((await transfer(id, target)).transfer_startup, []);
  await assert.rejects(transfer(shell.id, owner.getUserSession().user.id));
  assert.equal(
    (await transfer(shell.id, target)).transfer_startup[0].id,
    shell.id,
  );
  assert.deepEqual(await editShell(admin, { tagline: "Stale editor" }), []);
  assert.equal(await edit(admin, shell.id, { tagline: "Transferred" }), null);
  assert.deepEqual((await transfer(shell.id, custodian)).transfer_startup, []);
  assert.equal(
    (await edit(recipient, shell.id, { media: { gallery: [] } })).media.logo,
    ref,
  );
  const exists = async (id) =>
    !!(await graphql("query File($id:uuid!){file(id:$id){id}}", { id })).file;
  const replacement = await upload(recipient, shell.id);
  assert.deepEqual(
    (await edit(recipient, shell.id, { profile_setup: false })).early_adopter,
    award,
  );
  assert.deepEqual(
    (await edit(recipient, shell.id, { profile_setup: true })).early_adopter,
    award,
  );
  await edit(recipient, shell.id, { media: { banner: replacement } });
  assert.equal(await exists(scoped), false);
  assert.equal(await exists(image), true);
  await graphql(
    "mutation Remove($id:uuid!){delete_startups_by_pk(id:$id){id}}",
    { id: shell.id },
  );
  for (const file of [image, replacement, adminImage])
    assert.equal(await exists(file), false);
  assert.equal(await exists(otherImage), true);
  console.log(
    "Owner isolation, public photos, admin permissions, company email, Instagram requests and transfer passed",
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
  await graphql(
    `mutation Clean($emails:[citext!]!) {delete_startups(where:{name:{_like:"${run}%"}}){affected_rows} deleteUsers(where:{email:{_in:$emails}}){affected_rows}}`,
    { emails },
  );
  for (const id of files)
    await local("storage", "/files/" + id, undefined, true, "DELETE");
}
