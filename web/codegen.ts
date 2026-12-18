import type { CodegenConfig } from "@graphql-codegen/cli";

const operations = {
  plugins: ["typescript-operations", "typed-document-node"],
  config: {
    useTypeImports: true,
    scalars: { uuid: "string", timestamptz: "string", jsonb: "unknown" },
  },
};

export default {
  generates: {
    "src/lib/graphql/generated.ts": {
      ...operations,
      schema: ".schema.graphql",
      documents: ["src/**/*.graphql", "!src/lib/graphql/admin.graphql"],
    },
    "src/lib/graphql/admin-generated.ts": {
      ...operations,
      schema: ".admin-schema.graphql",
      documents: "src/lib/graphql/admin.graphql",
    },
  },
} satisfies CodegenConfig;
