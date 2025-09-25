export type JobStatus = "active" | "archived";

export interface Job {
	id: string;
	title: string;
	slug: string;
	status: JobStatus;
	tags: string[];
	order: number;
}

export type CandidateStage = "applied" | "screening" | "interview" | "offer" | "hired" | "rejected";

export interface Candidate {
	id: string;
	name: string;
	email: string;
	jobId: string | null;
	stage: CandidateStage;
}

export interface TimelineEvent {
	id: string;
	candidateId: string;
	type: "stage_change" | "note";
	createdAt: number;
	data: Record<string, unknown>;
}

export type QuestionType =
	| "single_choice"
	| "multi_choice"
	| "short_text"
	| "long_text"
	| "numeric"
	| "file";

export interface AssessmentQuestionBase {
	id: string;
	label: string;
	required?: boolean;
	condition?: {
		questionId: string;
		operator: "eq" | "neq" | "gt" | "lt" | "includes";
		value: unknown;
	};
}

export interface SingleChoiceQuestion extends AssessmentQuestionBase {
	type: "single_choice";
	options: string[];
}

export interface MultiChoiceQuestion extends AssessmentQuestionBase {
	type: "multi_choice";
	options: string[];
}

export interface ShortTextQuestion extends AssessmentQuestionBase {
	type: "short_text";
	maxLength?: number;
}

export interface LongTextQuestion extends AssessmentQuestionBase {
	type: "long_text";
	maxLength?: number;
}

export interface NumericQuestion extends AssessmentQuestionBase {
	type: "numeric";
	min?: number;
	max?: number;
}

export interface FileQuestion extends AssessmentQuestionBase {
	type: "file";
}

export type AssessmentQuestion =
	| SingleChoiceQuestion
	| MultiChoiceQuestion
	| ShortTextQuestion
	| LongTextQuestion
	| NumericQuestion
	| FileQuestion;

export interface AssessmentSection {
	id: string;
	title: string;
	questions: AssessmentQuestion[];
}

export interface Assessment {
	jobId: string;
	sections: AssessmentSection[];
}

export type AssessmentResponseValue = string | number | string[] | null;

export interface AssessmentSubmission {
	id: string;
	jobId: string;
	candidateId: string;
	createdAt: number;
	answers: Record<string, AssessmentResponseValue>;
}

export interface PaginatedResult<T> {
	items: T[];
	page: number;
	pageSize: number;
	total: number;
}


