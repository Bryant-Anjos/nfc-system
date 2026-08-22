export function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

export function publicUrl(publicToken: string): string {
  return `${baseUrl()}/p/${publicToken}`;
}

export function privateUrl(privateToken: string): string {
  return `${baseUrl()}/manage/${privateToken}`;
}
