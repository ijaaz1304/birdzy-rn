/** Collect all database match/reference images, never the uploaded identification photo. */
export function topMatchImageUrls(
  item: any,
  resolveFile?: (name: string | undefined, file: string) => string | undefined
): string[] {
  const payload = item?.match ?? item;
  const canonicalName = payload?.canonicalName ?? item?.canonicalName;
  const values = [
    ...(Array.isArray(payload?.imageUrls) ? payload.imageUrls : []),
    ...(Array.isArray(payload?.images) ? payload.images : []),
    payload?.defaultImageUrl,
    ...(Array.isArray(item?.imageUrls) ? item.imageUrls : []),
    ...(Array.isArray(item?.images) ? item.images : []),
    item?.defaultImageUrl,
    item?.image,
  ];
  const urls = values.flatMap((value) => {
    if (typeof value !== "string" || !value.trim()) return [];
    const trimmed = value.trim();
    if (/^(?:file|content|ph|assets-library|data):/i.test(trimmed)) return [];
    const uri = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : resolveFile?.(canonicalName, trimmed);
    return uri && /^https?:\/\//i.test(uri) ? [uri] : [];
  });
  return [...new Set(urls)];
}
