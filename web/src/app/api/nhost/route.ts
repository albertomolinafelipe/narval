export function GET() {
  const authUrl = process.env.NHOST_AUTH_URL;
  const graphqlUrl = process.env.NHOST_GRAPHQL_URL;
  const storageUrl = process.env.NHOST_STORAGE_URL;
  if (!authUrl || !graphqlUrl || !storageUrl) {
    return Response.json(
      { error: "Missing Nhost configuration" },
      { status: 503 },
    );
  }
  return Response.json({ authUrl, graphqlUrl, storageUrl });
}
