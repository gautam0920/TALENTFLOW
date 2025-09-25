import type { Job, PaginatedResult, Candidate, TimelineEvent, Assessment, AssessmentSubmission } from "./types";

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
	const res = await fetch(input, { headers: { "Content-Type": "application/json" }, ...init });
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || res.statusText);
	}
	return (await res.json()) as T;
}

export const api = {
	getJobs: (params: { search?: string; status?: string; page?: number; pageSize?: number; sort?: string }) => {
		const q = new URLSearchParams();
		if (params.search) q.set("search", params.search);
		if (params.status) q.set("status", params.status);
		if (params.page) q.set("page", String(params.page));
		if (params.pageSize) q.set("pageSize", String(params.pageSize));
		if (params.sort) q.set("sort", params.sort);
		return request<PaginatedResult<Job>>(`/jobs?${q.toString()}`);
	},
	getJob: (id: string) => request<Job>(`/jobs/${id}`),
	createJob: (payload: Pick<Job, "title" | "slug"> & Partial<Job>) =>
		request<Job>(`/jobs`, { method: "POST", body: JSON.stringify(payload) }),
	updateJob: (id: string, payload: Partial<Job>) => request<Job>(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
	reorderJob: (id: string, fromOrder: number, toOrder: number) =>
		request<{ ok: boolean }>(`/jobs/${id}/reorder`, { method: "PATCH", body: JSON.stringify({ fromOrder, toOrder }) }),

	// Candidates
	getCandidates: (params: { search?: string; stage?: string; page?: number; pageSize?: number }) => {
		const q = new URLSearchParams();
		if (params.search) q.set("search", params.search);
		if (params.stage) q.set("stage", params.stage);
		if (params.page) q.set("page", String(params.page));
		if (params.pageSize) q.set("pageSize", String(params.pageSize));
		return request<PaginatedResult<Candidate>>(`/candidates?${q.toString()}`);
	},
	createCandidate: (payload: Pick<Candidate, "name" | "email"> & Partial<Candidate>) =>
		request<Candidate>(`/candidates`, { method: "POST", body: JSON.stringify(payload) }),
	updateCandidate: (id: string, payload: Partial<Candidate>) =>
		request<Candidate>(`/candidates/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
	getCandidateTimeline: (id: string) => request<TimelineEvent[]>(`/candidates/${id}/timeline`),

	// Assessments
	getAssessment: (jobId: string) => request<Assessment>(`/assessments/${jobId}`),
	saveAssessment: (jobId: string, payload: Assessment) => request<{ ok: boolean }>(`/assessments/${jobId}`, { method: "PUT", body: JSON.stringify(payload) }),
	submitAssessment: (jobId: string, payload: Omit<AssessmentSubmission, "id" | "createdAt">) =>
		request<AssessmentSubmission>(`/assessments/${jobId}/submit`, { method: "POST", body: JSON.stringify(payload) }),
};


