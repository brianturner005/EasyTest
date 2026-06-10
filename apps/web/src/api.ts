import {
  RunResult,
  TestFlow,
  TestSelectorRequest,
  TestSelectorResponse,
  TestStep,
} from "@easytest/shared";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  listFlows: () => request<TestFlow[]>("/flows"),
  getFlow: (id: string) => request<TestFlow>(`/flows/${id}`),
  createFlow: (name: string) =>
    request<TestFlow>("/flows", { method: "POST", body: JSON.stringify({ name, steps: [] }) }),
  updateFlow: (id: string, name: string, steps: TestStep[]) =>
    request<TestFlow>(`/flows/${id}`, { method: "PUT", body: JSON.stringify({ name, steps }) }),
  deleteFlow: (id: string) => request<void>(`/flows/${id}`, { method: "DELETE" }),
  runFlow: (id: string) => request<RunResult>(`/flows/${id}/run`, { method: "POST" }),
  listRuns: (flowId: string) => request<RunResult[]>(`/runs/${flowId}`),
  testSelector: (body: TestSelectorRequest) =>
    request<TestSelectorResponse>("/test-selector", { method: "POST", body: JSON.stringify(body) }),
};
