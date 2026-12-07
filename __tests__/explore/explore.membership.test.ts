import { resolveExploreMembership } from "../../src/features/explore/services/resolveExploreMembership";
const page = (ids: string[], pageNo = 1, totalCount = ids.length) => ({
  data: ids.map((id) => ({ id })),
  pagination: { pageNo, pageSize: 2, totalCount },
});
test("joins seasonal membership pages without repeating a seeded initial read", async () => {
  const read = jest.fn().mockResolvedValue(page(["c"], 2, 3));
  const result = await resolveExploreMembership(
    read,
    (row: { id: string }) => row.id,
    new AbortController().signal,
    Promise.resolve(page(["a", "b"], 1, 3))
  );
  expect([...result.ids]).toEqual(["a", "b", "c"]);
  expect(result.complete).toBe(true);
  expect(read).toHaveBeenCalledTimes(1);
  expect(read).toHaveBeenCalledWith(2);
});
test("repeated pages stop with explicitly incomplete coverage", async () => {
  const read = jest.fn().mockResolvedValue(page(["a"], 1, 50));
  const result = await resolveExploreMembership(
    read,
    (row: { id: string }) => row.id,
    new AbortController().signal
  );
  expect(result.complete).toBe(false);
  expect(read).toHaveBeenCalledTimes(2);
});
test("canceled tab membership cannot issue a list request", async () => {
  const read = jest.fn(),
    owner = new AbortController();
  owner.abort();
  await expect(
    resolveExploreMembership(
      read,
      (row: { id: string }) => row.id,
      owner.signal
    )
  ).rejects.toThrow();
  expect(read).not.toHaveBeenCalled();
});
