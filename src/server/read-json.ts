// Reads a small JSON object and keeps no more than the limit, so a huge request cannot fill the memory.
// Anything else (too long, not JSON, not an object) gives {}, which the caller refuses.
export async function readJson(
  body: ReadableStream<Uint8Array> | null | undefined,
  limit = 10_000,
): Promise<Record<string, unknown>> {
  if (!body) return {};
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    // The rest is read and dropped: stopping halfway cuts the connection before the answer arrives.
    if (size <= limit) text += decoder.decode(value, { stream: true });
  }
  if (size > limit) return {};
  try {
    const json: unknown = JSON.parse(text);
    return json && typeof json === 'object' ? (json as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
