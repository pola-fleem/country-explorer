export async function getJson(url, signal, ms = 12000) {
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), ms);
  const abortRequest = () => abortController.abort();
  signal?.addEventListener("abort", abortRequest);
  try {
    const response = await fetch(url, { signal: abortController.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortRequest);
  }
}
