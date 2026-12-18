import type { CodegenConfig } from "@graphql-codegen/cli";

export default {
  schema: ".schema.graphql",
  documents: "src/**/*.graphql",
  generates: {
    "src/lib/graphql/generated.ts": {
      plugins: ["typescript", "typescript-operations", "typed-document-node"],
      config: {
        useTypeImports: true,
        scalars: { uuid: "string", timestamptz: "string", jsonb: "unknown" },
      },
    },
  },
} satisfies CodegenConfig;
