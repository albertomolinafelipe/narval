import { print } from "graphql";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type { NhostClient } from "@nhost/nhost-js";

// Codegen omits source locations, which the SDK's document overload requires.
export function request<T, V>(
  client: NhostClient,
  document: TypedDocumentNode<T, V>,
  variables: V,
) {
  return client.graphql.request<T, V>({ query: print(document), variables });
}
