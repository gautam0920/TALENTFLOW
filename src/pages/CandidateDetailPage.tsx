

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { MentionTextarea } from "../components/MentionTextarea";


export default function CandidateDetailPage() {
	const [note, setNote] = useState("");
	const [allCandidates, setAllCandidates] = useState<any[]>([]);

	const { id } = useParams();
	// Fetch candidate info and all candidates for mentions
	const { data: candidate, isLoading: isLoadingCandidate, isError: isErrorCandidate, error: errorCandidate } = useQuery({
		queryKey: ["candidate", id],
		queryFn: async () => {
			if (!id) return null;
			const r = await api.getCandidates({ page: 1, pageSize: 1000 });
			setAllCandidates(r.items);
			return r.items.find((c: any) => c.id === id) || null;
		},
		enabled: !!id,
	});
	// Fetch timeline
	const { data: timeline, isLoading, isError, error } = useQuery({
		queryKey: ["candidate-timeline", id],
		queryFn: () => api.getCandidateTimeline(id!),
		enabled: !!id,
	});

	 return (
	 	<div style={{ padding: 0, background: '#36454F', minHeight: '100vh' }}>
			<div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gap: 32 }}>
				<div style={{ background: '#22313a', borderRadius: 18, boxShadow: '0 8px 32px #0003', padding: 36, minWidth: 320, maxWidth: 420, width: '100%', boxSizing: 'border-box', marginTop: 40, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
					<Link to="/candidates" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none', marginBottom: 18, fontSize: 16, alignSelf: 'flex-start', transition: 'color 0.18s' }} onMouseOver={e => e.currentTarget.style.color = '#1e40af'} onMouseOut={e => e.currentTarget.style.color = '#2563eb'}>← Back to Candidates</Link>
					<h2 style={{ fontSize: 30, fontWeight: 700, color: '#fff', marginBottom: 12, textAlign: 'center', letterSpacing: 0.2 }}>Candidate Details</h2>
					{isLoadingCandidate && <div style={{ color: '#fff', textAlign: 'center', marginBottom: 16 }}>Loading candidate info...</div>}
					{isErrorCandidate && <div style={{ color: '#ef4444', textAlign: 'center', marginBottom: 16 }}>{(errorCandidate as Error).message}</div>}
					{candidate && (
						<div style={{
							background: '#334155',
							border: '1.5px solid #22c55e',
							borderRadius: 14,
							boxShadow: '0 2px 8px #22c55e22',
							padding: '18px 24px',
							marginBottom: 24,
							width: '100%',
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'flex-start',
							gap: 8
						}}>
							<div style={{ fontSize: 22, fontWeight: 700, color: '#22c55e', marginBottom: 2 }}>{candidate.name}</div>
							<div style={{ fontSize: 16, color: '#fff', marginBottom: 2 }}><b>Email:</b> {candidate.email}</div>
							<div style={{ fontSize: 16, color: '#fff', marginBottom: 2 }}><b>Stage:</b> {candidate.stage.charAt(0).toUpperCase() + candidate.stage.slice(1)}</div>
							{candidate.jobId && <div style={{ fontSize: 16, color: '#fff', marginBottom: 2 }}><b>Job ID:</b> {candidate.jobId}</div>}
						</div>
					)}
 					<h3 style={{ fontSize: 22, fontWeight: 600, color: '#fff', marginBottom: 14, marginTop: 0, alignSelf: 'flex-start' }}>Timeline</h3>
 					{/* Notes with @mentions */}
 					<div style={{ width: '100%', marginBottom: 18 }}>
 						<div style={{ fontWeight: 600, color: '#fff', marginBottom: 6 }}>Notes</div>
 						<MentionTextarea
 							value={note}
 							onChange={setNote}
 							suggestions={allCandidates.map(c => c.name)}
 						/>
 						<div style={{ color: '#cbd5e1', fontSize: 14, marginTop: 6 }}>
 							<b>Preview:</b> {note.split(/(@\w+)/g).map((part, i) =>
 								part.startsWith('@') ? <span key={i} style={{ color: '#22c55e', fontWeight: 700 }}>{part}</span> : <span key={i}>{part}</span>
 							)}
 						</div>
 					</div>
					{isLoading && <div style={{ color: '#fff', textAlign: 'center' }}>Loading timeline...</div>}
					{isError && <div style={{ color: '#ef4444', textAlign: 'center' }}>{(error as Error).message}</div>}
					{timeline && timeline.length === 0 && <div style={{ color: '#cbd5e1', textAlign: 'center' }}>No timeline events.</div>}
					{timeline && timeline.length > 0 && (
						<ul style={{ listStyle: 'none', padding: 0, margin: 0, width: '100%', display: 'grid', gap: 18 }}>
							{timeline.map((t, idx) => (
								<li key={t.id} style={{ background: '#1e293b', border: '1.5px solid #22c55e', borderRadius: 12, padding: '18px 20px', color: '#fff', fontSize: 16, fontWeight: 500, boxShadow: '0 2px 8px #22c55e22', display: 'flex', alignItems: 'center', gap: 14, animation: `fadeInUp 0.5s ${idx * 0.08 + 0.1}s both` }}>
									<span style={{ fontWeight: 700, color: '#22c55e', fontSize: 15, marginRight: 10 }}>{new Date(t.createdAt).toLocaleString()}</span>
									<span style={{ color: '#fff', fontWeight: 500 }}>{t.type.replace('_', ' ')}</span>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
			<style>{`
				@keyframes fadeInUp {
					from { opacity: 0; transform: translateY(24px); }
					to { opacity: 1; transform: translateY(0); }
				}
			`}</style>
		</div>
	);
}




