import { useEffect, useMemo, useState } from "react";
import type { Job } from "../types";
import { z } from "zod";

const jobSchema = z.object({
	title: z.string().min(1, "Title is required"),
	slug: z
		.string()
		.min(1, "Slug is required")
		.regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
	status: z.union([z.literal("active"), z.literal("archived")]).default("active"),
	tags: z.array(z.string()).default([]),
});

function toSlug(input: string) {
	return input
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, "")
		.trim()
		.replace(/\s+/g, "-");
}

export function JobFormModal({
	open,
	onClose,
	initial,
	onSubmit,
}: {
	open: boolean;
	onClose: () => void;
	initial?: Job | null;
	onSubmit: (values: z.infer<typeof jobSchema>) => Promise<void> | void;
}) {
	const [title, setTitle] = useState("");
	const [slug, setSlug] = useState("");
	const [status, setStatus] = useState<Job["status"]>("active");
	const [tagsInput, setTagsInput] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		if (initial) {
			setTitle(initial.title);
			setSlug(initial.slug);
			setStatus(initial.status);
			setTagsInput(initial.tags.join(", "));
		} else {
			setTitle("");
			setSlug("");
			setStatus("active");
			setTagsInput("");
		}
		setError(null);
	}, [initial, open]);

	useEffect(() => {
		if (!initial) {
			const generated = toSlug(title);
			setSlug(generated);
		}
	}, [title, initial]);

	const parsed = useMemo(() => {
		return jobSchema.safeParse({
			title,
			slug,
			status,
			tags: tagsInput
				.split(",")
				.map(t => t.trim())
				.filter(Boolean),
		});
	}, [title, slug, status, tagsInput]);

	async function handleSubmit() {
		setError(null);
		const res = parsed;
		if (!res.success) {
			setError(res.error.issues.map(i => i.message).join("; "));
			return;
		}
		try {
			setBusy(true);
			await onSubmit(res.data);
			onClose();
		} catch (e: any) {
			setError(e?.message || "Failed to save");
		} finally {
			setBusy(false);
		}
	}

	if (!open) return null;

	return (
		   <div style={{ position: "fixed", inset: 0, background: "#36454Fcc", display: "grid", placeItems: "center", zIndex: 50 }}>
		<div style={{
			background: 'rgba(255,255,255,0.85)',
			minWidth: 260,
			maxWidth: 340,
			width: '100%',
			padding: 20,
			borderRadius: 22,
			boxShadow: '0 8px 32px #22c55e33, 0 1.5px 0 #fff',
			border: '2.5px solid #22c55e',
			display: 'flex',
			flexDirection: 'column',
			gap: 18,
			color: '#18181b',
			backdropFilter: 'blur(8px)',
			WebkitBackdropFilter: 'blur(8px)',
			transition: 'box-shadow 0.2s, border 0.2s',
		}}>
					<h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 26, fontWeight: 700, color: '#000', textAlign: 'center' }}>{initial ? "Edit Job" : "New Job"}</h3>
					<div style={{ display: "grid", gap: 16 }}>
					   <label style={{ color: '#000', fontWeight: 500 }}>
						   <div style={{ marginBottom: 4 }}>Title</div>
						   <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" style={{ width: '100%', fontSize: 16, padding: '10px 16px', borderRadius: 9999, border: '1.5px solid #22c55e', outline: 'none', boxShadow: '0 2px 8px #22c55e22', background: '#f8fafc', transition: 'border 0.2s, box-shadow 0.2s', color: '#000' }} />
					   </label>
					   <label style={{ color: '#000', fontWeight: 500 }}>
						   <div style={{ marginBottom: 4 }}>Slug</div>
						   <input value={slug} onChange={e => setSlug(e.target.value)} placeholder="senior-frontend-engineer" style={{ width: '100%', fontSize: 16, padding: '10px 16px', borderRadius: 9999, border: '1.5px solid #22c55e', outline: 'none', boxShadow: '0 2px 8px #22c55e22', background: '#f8fafc', transition: 'border 0.2s, box-shadow 0.2s', color: '#000' }} />
					   </label>
					   <label style={{ color: '#000', fontWeight: 500 }}>
						   <div style={{ marginBottom: 4 }}>Status</div>
						   <select value={status} onChange={e => setStatus(e.target.value as Job["status"])} style={{ width: '100%', fontSize: 16, padding: '10px 16px', borderRadius: 9999, border: '1.5px solid #22c55e', outline: 'none', background: '#f8fafc', color: '#000' }}>
							   <option value="active">Active</option>
							   <option value="archived">Archived</option>
						   </select>
					   </label>
					   <label style={{ color: '#000', fontWeight: 500 }}>
						   <div style={{ marginBottom: 4 }}>Tags (comma-separated)</div>
						   <input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="remote, urgent" style={{ width: '100%', fontSize: 16, padding: '10px 16px', borderRadius: 9999, border: '1.5px solid #22c55e', outline: 'none', boxShadow: '0 2px 8px #22c55e22', background: '#f8fafc', transition: 'border 0.2s, box-shadow 0.2s', color: '#000' }} />
					   </label>
					   {error && <div style={{ color: "red", textAlign: 'center' }}>{error}</div>}
						<div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
							<button onClick={onClose} disabled={busy} style={{ padding: '8px 18px', borderRadius: 9999, background: '#e0e7ef', color: '#18181b', border: 'none', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Cancel</button>
							<button onClick={handleSubmit} disabled={busy || !parsed.success} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 9999, fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>{initial ? "Save" : "Create"}</button>
					   </div>
				   </div>
			   </div>
		   </div>
	);
}



