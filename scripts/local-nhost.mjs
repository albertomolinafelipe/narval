import { readFileSync } from "node:fs";
import { request } from "node:http";
import assert from "node:assert/strict";
const key = readFileSync(new URL("../.secrets", import.meta.url), "utf8").match(
  /^HASURA_GRAPHQL_ADMIN_SECRET\s*=\s*['"]?([^'"\s]+)/m,
)[1];

// Pin admin traffic to loopback regardless of DNS, cloud links or web settings.
export async function local(
  service,
  path,
  body,
  admin = true,
  method = body ? "POST" : "GET",
) {
  const payload = body && new Response(body);
  const bytes = payload && Buffer.from(await payload.arrayBuffer());
  return new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "127.0.0.1",
        port: 1337,
        path: `/v1${path}`,
        method,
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
export async function graphql(query, variables = {}) {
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
