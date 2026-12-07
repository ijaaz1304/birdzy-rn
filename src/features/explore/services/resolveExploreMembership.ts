/** Resolve tab species using the existing paginated list; never infer season from sighting dates. */
export async function resolveExploreMembership<T>(
  read: (
    page: number
  ) => Promise<{
    data: T[];
    pagination: { pageNo: number; pageSize: number; totalCount: number };
  }>,
  key: (item: T) => string,
  signal: AbortSignal,
  seed?: Promise<{
    data: T[];
    pagination: { pageNo: number; pageSize: number; totalCount: number };
  }>
): Promise<{ ids: Set<string>; complete: boolean }> {
  const ids = new Set<string>();
  let pageNo = 1;
  for (let reads = 0; reads < 15; reads++) {
    if (signal.aborted) throw new Error("Map request canceled");
    const page = reads === 0 && seed ? await seed : await read(pageNo);
    if (signal.aborted) throw new Error("Map request canceled");
    const before = ids.size;
    page.data.forEach((item) => {
      const id = key(item);
      if (id) ids.add(id);
    });
    if (ids.size >= page.pagination.totalCount) return { ids, complete: true };
    if (!page.data.length || ids.size === before) break;
    pageNo = Math.max(pageNo + 1, page.pagination.pageNo + 1);
  }
  return { ids, complete: false };
}
