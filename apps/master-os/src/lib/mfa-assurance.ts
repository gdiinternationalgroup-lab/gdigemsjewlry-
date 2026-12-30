// Never infer AAL2 from a successful code submission alone.
export async function confirmAal2(
  getLevel: () => Promise<{ data: { currentLevel: string | null } | null; error: unknown }>,
): Promise<boolean> {
  try {
    const { data, error } = await getLevel();
    return !error && data?.currentLevel === "aal2";
  } catch {
    return false;
  }
}
