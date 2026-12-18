import type { NhostClient } from "@nhost/nhost-js";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { print } from "graphql";

// Request the scoped role for this operation only. Hasura checks the JWT.
export async function adminRequest<T, V>(
  client: NhostClient,
  document: TypedDocumentNode<T, V>,
  variables: V,
) {
  const { body } = await client.graphql.request<T, V>(
    { query: print(document), variables },
    { headers: { "x-hasura-role": "narval_admin" } },
  );
  if (!body.data || body.errors?.length) throw Error("Admin request failed");
  return body.data;
}
