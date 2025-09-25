import { http, HttpResponse, delay } from "msw";
import { db } from "../db";
import type { Job, Candidate, Assessment, AssessmentSubmission } from "../types";

function parseNumber(value: string | null, fallback: number): number {
	const n = value ? parseInt(value, 10) : NaN;
	return Number.isFinite(n) ? n : fallback;
}

function maybeError(prob = 0.08) {
	if (Math.random() < prob) {
		return HttpResponse.json({ message: "Simulated server error" }, { status: 500 });
	}
	return null;
}

async function simulateLatency() {
	const ms = 200 + Math.random() * 1000; // 200–1200ms
	await delay(ms);
}

export const handlers = [
	// Jobs list with filtering + pagination
	http.get("/jobs", async ({ request }) => {
		await simulateLatency();
		const url = new URL(request.url);
		const search = (url.searchParams.get("search") || "").toLowerCase();
		const status = url.searchParams.get("status");
		const page = parseNumber(url.searchParams.get("page"), 1);
		const pageSize = parseNumber(url.searchParams.get("pageSize"), 10);
		const sort = url.searchParams.get("sort") || "order";

		let items = await db.jobs.toArray();
		if (search) {
			items = items.filter(j => j.title.toLowerCase().includes(search) || j.slug.includes(search));
		}
		if (status === "active" || status === "archived") {
			items = items.filter(j => j.status === status);
		}
		items.sort((a: Job, b: Job) => {
			if (sort === "title") return a.title.localeCompare(b.title);
			if (sort === "order") return a.order - b.order;
			return a.title.localeCompare(b.title);
		});
		const total = items.length;
		const start = (page - 1) * pageSize;
		const paged = items.slice(start, start + pageSize);
		return HttpResponse.json({ items: paged, page, pageSize, total });
	}),

	// Get job by id
	http.get("/jobs/:id", async ({ params }) => {
		await simulateLatency();
		const id = params.id as string;
		const job = await db.jobs.get(id);
		if (!job) return HttpResponse.json({ message: "not found" }, { status: 404 });
		return HttpResponse.json(job);
	}),

	// Create job
	http.post("/jobs", async ({ request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.1);
		if (potentialError) return potentialError;
		const body = (await request.json()) as Partial<Job>;
		if (!body.title || !body.slug) return HttpResponse.json({ message: "title and slug required" }, { status: 400 });
		const existing = await db.jobs.where({ slug: body.slug }).first();
		if (existing) return HttpResponse.json({ message: "slug must be unique" }, { status: 409 });
		const maxOrder = (await db.jobs.toArray()).reduce((m, j) => Math.max(m, j.order), -1);
		const job: Job = {
			id: crypto.randomUUID(),
			title: body.title!,
			slug: body.slug!,
			status: (body.status as Job["status"]) || "active",
			tags: body.tags || [],
			order: maxOrder + 1,
		};
		await db.jobs.add(job);
		return HttpResponse.json(job, { status: 201 });
	}),

	// Update job
	http.patch("/jobs/:id", async ({ params, request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.08);
		if (potentialError) return potentialError;
		const id = params.id as string;
		const body = (await request.json()) as Partial<Job>;
		const job = await db.jobs.get(id);
		if (!job) return HttpResponse.json({ message: "not found" }, { status: 404 });
		if (body.slug && body.slug !== job.slug) {
			const existing = await db.jobs.where({ slug: body.slug }).first();
			if (existing) return HttpResponse.json({ message: "slug must be unique" }, { status: 409 });
		}
		const updated = { ...job, ...body } as Job;
		await db.jobs.put(updated);
		return HttpResponse.json(updated);
	}),

	// Reorder job (optimistic friendly; may fail)
	http.patch("/jobs/:id/reorder", async ({ params, request }) => {
		await simulateLatency();
		const id = params.id as string;
		// Force 5-10% failure rate
		const potentialError = maybeError(0.08);
		if (potentialError) return potentialError;
			const { toOrder } = (await request.json()) as { fromOrder: number; toOrder: number }; 
		const items = await db.jobs.toArray();
		const moving = items.find(j => j.id === id);
		if (!moving) return HttpResponse.json({ message: "not found" }, { status: 404 });
		// Recompute orders
		items.sort((a, b) => a.order - b.order);
		const without = items.filter(j => j.id !== id);
		const clamped = Math.max(0, Math.min(toOrder, without.length));
		without.splice(clamped, 0, moving);
		await db.transaction("rw", db.jobs, async () => {
			for (let i = 0; i < without.length; i++) {
				await db.jobs.update(without[i].id, { order: i });
			}
		});
		return HttpResponse.json({ ok: true });
	}),

	// Candidates list with search and stage filter (server-like pagination by page only)
	http.get("/candidates", async ({ request }) => {
		await simulateLatency();
		const url = new URL(request.url);
		const search = (url.searchParams.get("search") || "").toLowerCase();
		const stage = url.searchParams.get("stage");
		const page = parseNumber(url.searchParams.get("page"), 1);
		const pageSize = parseNumber(url.searchParams.get("pageSize"), 50);
		let items = await db.candidates.toArray();
		if (search) {
			items = items.filter(c => c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search));
		}
		if (stage) items = items.filter(c => c.stage === stage);
		const total = items.length;
		const start = (page - 1) * pageSize;
		const paged = items.slice(start, start + pageSize);
		return HttpResponse.json({ items: paged, page, pageSize, total });
	}),

	// Create candidate
	http.post("/candidates", async ({ request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.1);
		if (potentialError) return potentialError;
		const body = (await request.json()) as Partial<Candidate>;
		if (!body.name || !body.email) return HttpResponse.json({ message: "name and email required" }, { status: 400 });
		const candidate: Candidate = {
			id: crypto.randomUUID(),
			name: body.name!,
			email: body.email!,
			stage: (body.stage as Candidate["stage"]) || "applied",
			jobId: body.jobId ?? null,
		};
		await db.candidates.add(candidate);
		return HttpResponse.json(candidate, { status: 201 });
	}),

	// Update candidate
	http.patch("/candidates/:id", async ({ params, request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.08);
		if (potentialError) return potentialError;
		const id = params.id as string;
		const body = (await request.json()) as Partial<Candidate>;
		const existing = await db.candidates.get(id);
		if (!existing) return HttpResponse.json({ message: "not found" }, { status: 404 });
		const updated = { ...existing, ...body } as Candidate;
		await db.candidates.put(updated);
		if (body.stage && body.stage !== existing.stage) {
			await db.timeline.add({ id: crypto.randomUUID(), candidateId: id, type: "stage_change", createdAt: Date.now(), data: { from: existing.stage, to: body.stage } });
		}
		return HttpResponse.json(updated);
	}),

	// Candidate timeline
	http.get("/candidates/:id/timeline", async ({ params }) => {
		await simulateLatency();
		const id = params.id as string;
		const items = await db.timeline.where({ candidateId: id }).toArray();
		items.sort((a, b) => a.createdAt - b.createdAt);
		return HttpResponse.json(items);
	}),

	// Assessments
	http.get("/assessments/:jobId", async ({ params }) => {
		await simulateLatency();
		const jobId = params.jobId as string;
		const a = await db.assessments.get(jobId);
		return HttpResponse.json(a ?? { jobId, sections: [] as Assessment["sections"] });
	}),

	http.put("/assessments/:jobId", async ({ params, request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.08);
		if (potentialError) return potentialError;
		const jobId = params.jobId as string;
		const body = (await request.json()) as Assessment;
		if (!Array.isArray(body.sections)) return HttpResponse.json({ message: "invalid" }, { status: 400 });
		await db.assessments.put({ jobId, sections: body.sections });
		return HttpResponse.json({ ok: true });
	}),

	http.post("/assessments/:jobId/submit", async ({ params, request }) => {
		await simulateLatency();
		const potentialError = maybeError(0.1);
		if (potentialError) return potentialError;
		const jobId = params.jobId as string;
		const body = (await request.json()) as Omit<AssessmentSubmission, "id" | "createdAt">;
		const rec: AssessmentSubmission = { id: crypto.randomUUID(), jobId, candidateId: body.candidateId, createdAt: Date.now(), answers: body.answers };
		await db.submissions.add(rec);
		return HttpResponse.json(rec, { status: 201 });
	}),
];


