import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Analysis, AnalysisKind, ProjectIntegrations } from "./types";
import { fetchMetaSnapshot, type MetaAccountSnapshot } from "@/lib/integrations/meta";

type DashClient = Awaited<ReturnType<typeof createClient>>;

/** 연동 정보 (RLS: 직원만 조회 가능 → 고객사는 null) */
export async function getIntegrations(supabase: DashClient, projectId: string): Promise<ProjectIntegrations | null> {
  const { data } = await supabase.from("project_integrations").select("*").eq("project_id", projectId).maybeSingle();
  return (data as ProjectIntegrations | null) ?? null;
}

/** 목록은 메타만, 본문(result_md)은 최신 완료 1건만 포함 (페이지 크기 절감). 나머지는 클릭 시 loadAnalysis 로 조회 */
export async function listAnalyses(supabase: DashClient, projectId: string, kind: AnalysisKind, limit = 10): Promise<Analysis[]> {
  const { data } = await supabase.from("analyses").select("id,project_id,kind,status,title,error,model,created_by,created_at,input").eq("project_id", projectId).eq("kind", kind).order("created_at", { ascending: false }).limit(limit);
  const list = ((data ?? []) as Omit<Analysis, "result_md">[]).map((a) => ({ ...a, result_md: null as string | null }));
  const latest = list.find((a) => a.status === "done");
  if (latest) { const { data: full } = await supabase.from("analyses").select("result_md").eq("id", latest.id).single(); latest.result_md = full?.result_md ?? null; }
  return list as Analysis[];
}

export async function loadAnalysis(supabase: DashClient, id: string): Promise<Analysis | null> {
  const { data } = await supabase.from("analyses").select("*").eq("id", id).maybeSingle();
  return (data as Analysis | null) ?? null;
}

const SNAPSHOT_TTL_MS = 30 * 60 * 1000;

/** Meta 스냅샷: 30분 캐시. refresh=true 면 강제 재조회. staleOk=true 면 오래된 캐시라도 일단 돌려주고(stale: true) 호출한 쪽이 뒤에서 갱신한다. */
export async function getMetaSnapshot(supabase: DashClient, projectId: string, adAccountId: string, preset: string, refresh = false, staleOk = false): Promise<{ snapshot: MetaAccountSnapshot; cached_at: string; fresh: boolean; stale: boolean }> {
  if (!refresh) {
    const { data } = await supabase.from("meta_snapshots").select("fetched_at,data").eq("project_id", projectId).eq("date_preset", preset).maybeSingle();
    if (data) {
      const stale = Date.now() - new Date(data.fetched_at).getTime() >= SNAPSHOT_TTL_MS;
      if (!stale || staleOk) return { snapshot: data.data as MetaAccountSnapshot, cached_at: data.fetched_at, fresh: false, stale };
    }
  }
  // 추적 시작일이 있으면 그 전 데이터(이전 대행사 집행분)는 읽지 않는다
  const { data: integ } = await supabase.from("project_integrations").select("track_from").eq("project_id", projectId).maybeSingle();
  const snapshot = await fetchMetaSnapshot(adAccountId, preset, (integ?.track_from as string | null | undefined) ?? null);
  await supabase.from("meta_snapshots").upsert({ project_id: projectId, date_preset: preset, fetched_at: new Date().toISOString(), data: snapshot }, { onConflict: "project_id,date_preset" });
  return { snapshot, cached_at: new Date().toISOString(), fresh: true, stale: false };
}
