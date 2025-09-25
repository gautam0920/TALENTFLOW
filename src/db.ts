import Dexie, { type Table } from "dexie";
import type { Assessment, AssessmentSubmission, Candidate, Job, TimelineEvent } from "./types";

export class TalentFlowDB extends Dexie {
	jobs!: Table<Job, string>;
	candidates!: Table<Candidate, string>;
	timeline!: Table<TimelineEvent, string>;
	assessments!: Table<Assessment, string>;
	submissions!: Table<AssessmentSubmission, string>;

	constructor() {
		super("talentflow-db");
		this.version(1).stores({
			jobs: "id, slug, status, order",
			candidates: "id, email, stage, jobId",
			timeline: "id, candidateId, createdAt",
			assessments: "jobId",
			submissions: "id, jobId, candidateId, createdAt",
		});
	}
}

export const db = new TalentFlowDB();


