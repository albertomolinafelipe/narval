import { readFileSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { buildClientSchema, getIntrospectionQuery, printSchema } from "graphql";

// Only introspect local application permissions, never the admin schema or a linked project.
const secret = readFileSync("../.secrets", "utf8").match(
  /^HASURA_GRAPHQL_ADMIN_SECRET\s*=\s*['"]?([^'"\s]+)/m,
)[1];
for (const role of ["user", "narval_admin"]) {
  const response = await new Promise((resolve, reject) => {
    const req = request(
      "http://127.0.0.1:1337/v1",
      {
        method: "POST",
        headers: {
          host: "local.graphql.local.nhost.run",
          "content-type": "application/json",
          "x-hasura-admin-secret": secret,
          "x-hasura-role": role,
          "x-hasura-user-id": "00000000-0000-4000-8000-000000000000",
        },
      },
      resolve,
    );
    req.on("error", reject);
    req.end(JSON.stringify({ query: getIntrospectionQuery() }));
  });
  let body = "";
  response.setEncoding("utf8");
  for await (const chunk of response) body += chunk;
  const { data, errors } = JSON.parse(body);
  if (errors) throw Error(errors[0].message);
  writeFileSync(
    role === "user" ? ".schema.graphql" : ".admin-schema.graphql",
    printSchema(buildClientSchema(data)),
  );
}
