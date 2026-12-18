import { serviceUrls } from "../nhost-config";
import { print } from "graphql";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

export async function publicQuery<T, V>(
  document: TypedDocumentNode<T, V>,
  variables: V,
): Promise<T> {
  const { graphqlUrl: endpoint } = await serviceUrls();
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: print(document), variables }),
  });
  if (!response.ok)
    throw new Error(`GraphQL request failed: ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length || !data) throw new Error("GraphQL query failed");
  return data;
}
