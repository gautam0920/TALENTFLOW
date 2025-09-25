import { db } from "./db";
import { faker } from "@faker-js/faker";
import type { Assessment, Candidate, CandidateStage, Job, TimelineEvent } from "./types";

const stages: CandidateStage[] = ["applied", "screening", "interview", "offer", "hired", "rejected"];

function makeSlug(input: string): string {
	return input
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, "")
		.trim()
		.replace(/\s+/g, "-");
}

export async function seedIfEmpty() {
	const jobsCount = await db.jobs.count();
	if (jobsCount > 0) return; // already seeded

	const jobs: Job[] = Array.from({ length: 25 }).map((_, i) => {
		const title = faker.person.jobTitle();
		return {
			id: crypto.randomUUID(),
			title,
			slug: `${makeSlug(title)}-${i}`,
			status: i % 5 === 0 ? "archived" : "active",
			tags: faker.helpers.arrayElements(["remote", "onsite", "urgent", "part-time", "contract"], faker.number.int({ min: 0, max: 3 })),
			order: i,
		};
	});

	await db.jobs.bulkAdd(jobs);

	const candidates: Candidate[] = [];
	const timeline: TimelineEvent[] = [];
	const candidateCount = 1000;
	for (let i = 0; i < candidateCount; i++) {
		const job = faker.helpers.arrayElement(jobs);
		const stage = faker.helpers.arrayElement(stages);
		const id = crypto.randomUUID();
		candidates.push({
			id,
			name: faker.person.fullName(),
			email: faker.internet.email().toLowerCase(),
			jobId: job.id,
			stage,
		});
		timeline.push({
			id: crypto.randomUUID(),
			candidateId: id,
			type: "stage_change",
			createdAt: Date.now() - faker.number.int({ min: 0, max: 1000 * 60 * 60 * 24 * 30 }),
			data: { to: stage },
		});
	}
	await db.candidates.bulkAdd(candidates);
	await db.timeline.bulkAdd(timeline);

	// Seed a few assessments with 10+ questions
	for (let j = 0; j < 3; j++) {
		const job = jobs[j];
		const sections: Assessment["sections"] = [
			{
				id: crypto.randomUUID(),
				title: "General",
				questions: Array.from({ length: 6 }).map(() => ({
					id: crypto.randomUUID(),
					label: faker.lorem.sentence(),
					type: "short_text" as const,
					required: faker.datatype.boolean(),
					maxLength: 200,
				})),
			},
			{
				id: crypto.randomUUID(),
				title: "Technical",
				questions: [
					{ id: crypto.randomUUID(), label: "Years of experience", type: "numeric", min: 0, max: 40 },
					{ id: crypto.randomUUID(), label: "Preferred stack", type: "multi_choice", options: ["React", "Vue", "Angular", "Node", "Python"] },
					{ id: crypto.randomUUID(), label: "Open to relocation?", type: "single_choice", options: ["Yes", "No"] },
					{ id: crypto.randomUUID(), label: "Resume", type: "file" },
				],
			},
		];
		await db.assessments.put({ jobId: job.id, sections });
	}
}


