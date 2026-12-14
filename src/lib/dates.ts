// Blog dates are stored as ISO "2026-11-02"; show them the Chinese way, "2026年11月2日".
export function zhDate(iso: string): string {
  return iso.replace(/^(\d{4})-0?(\d+)-0?(\d+)$/, "$1年$2月$3日");
}
