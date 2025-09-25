import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { PillRow } from "../components/PillRow";

export default function JobDetailPage() {
	const { jobId } = useParams();
	const qc = useQueryClient();
	const { data, isLoading, isError, error } = useQuery({
		queryKey: ["job", jobId],
		queryFn: () => api.getJob(jobId!),
		enabled: !!jobId,
	});

	return (
		<div style={{ width: '100%', padding: '0 8px', maxWidth: 420, margin: '0 auto' }}>
			<div style={{ marginBottom: 12 }}>
				<Link to="/jobs">← Back to Jobs</Link>
			</div>
			{isLoading && <div>Loading...</div>}
			{isError && <div style={{ color: "red" }}>{(error as Error).message}</div>}
			{data && (
				<div style={{ display: "grid", gap: 12 }}>
					<PillRow index={0} title={data.title} subtitle={`Slug: ${data.slug}`} right={<span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{data.status}</span>} />
					<PillRow index={1} title="Tags" subtitle={data.tags.join(", ") || "—"} right={<a href={`#/assessments/${data.id}`} style={{ textDecoration: 'none' }}>Open Assessment</a>} />
					<div style={{ display: 'flex', gap: 8 }}>
						<button onClick={async () => { await api.updateJob(data.id, { status: data.status === 'active' ? 'archived' : 'active' }); qc.invalidateQueries({ queryKey: ["job", jobId] }); qc.invalidateQueries({ queryKey: ["jobs"] }); }} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 9999 }}>{data.status === 'active' ? 'Archive' : 'Unarchive'}</button>
					</div>
				</div>
			)}
		</div>
	);
}



