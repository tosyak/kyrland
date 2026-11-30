/** The public POST endpoint is configuration, never a private recipient address. */
export function enquiryEndpoint(value: string | undefined): string | undefined {
  const endpoint = value?.trim();
  if (!endpoint) return undefined;
  if (/^\/(?!\/)/.test(endpoint) && !/[\\\s#]/.test(endpoint)) return endpoint;
  try {
    const url = new URL(endpoint);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (
      (url.protocol === 'https:' || (local && url.protocol === 'http:')) &&
      !url.username &&
      !url.password &&
      !url.hash
    )
      return endpoint;
  } catch {
    /* Fall through to a configuration error without echoing secrets. */
  }
  throw new Error(
    'PUBLIC_ENQUIRY_ENDPOINT must be an HTTPS POST URL or a same-origin path (HTTP loopback is allowed for local tests).',
  );
}

/** Use the Instagram account recorded alongside the company's other public profiles. */
export function instagramProfile(profiles: readonly string[] = []): string | undefined {
  return profiles.find((profile) => {
    try {
      const url = new URL(profile);
      return url.protocol === 'https:' && /^(?:www\.)?instagram\.com$/.test(url.hostname);
    } catch {
      return false;
    }
  });
}
