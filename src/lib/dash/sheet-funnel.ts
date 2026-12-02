import "server-only";
import { parseDate } from "@/lib/integrations/leadsync";
import { dateColumn, loadSheetGrid } from "./sheet-leads";
import type { SheetFunnelStep } from "./types";

/**
 * 리드 시트의 열 값으로 짠 브랜드별 퍼널 (리드 다음 단계들).
 * 한 리드가 뒤 단계에 도달했으면 앞 단계에도 센다 (시트에서 값이 덮어써져도 퍼널이 뒤집히지 않게).
 * ranges 는 [시작, 끝) 밀리초 구간들이고, 구간마다 단계별 건수를 돌려준다. 시트가 없거나 읽지 못하면 null.
 */
export async function sheetFunnelCounts(projectId: string, steps: SheetFunnelStep[], ranges: [number, number][]): Promise<number[][] | null> {
  const grid = await loadSheetGrid(projectId).catch(() => null);
  if (!grid) return null;
  const dc = dateColumn(grid.header);
  if (dc < 0) return null;
  const norm = (s: string) => s.replace(/\s/g, "");
  const col = (name: string) => grid.header.findIndex((h) => norm(h) === norm(name));
  const rules = steps.map((s) => s.when.map((w) => ({ at: col(w.col), vals: (w.in ?? []).map(norm), filled: !!w.filled })));
  const out = ranges.map(() => steps.map(() => 0));
  for (const r of grid.rows) {
    const iso = parseDate(r[dc] ?? ""); if (!iso) continue;
    const t = new Date(iso).getTime();
    const hit = rules.map((rs) => rs.some((w) => { const v = norm(r[w.at] ?? ""); return w.at >= 0 && v !== "" && (w.filled || w.vals.includes(v)); }));
    for (let i = hit.length - 2; i >= 0; i--) hit[i] = hit[i] || hit[i + 1];
    ranges.forEach(([a, b], k) => { if (t >= a && t < b) hit.forEach((h, i) => { if (h) out[k][i]++; }); });
  }
  return out;
}
