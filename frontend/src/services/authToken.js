let tokenProvider = null;

export function setClerkTokenProvider(provider) {
  tokenProvider = provider;
}

export async function getClerkToken() {
  return tokenProvider ? tokenProvider() : null;
}
