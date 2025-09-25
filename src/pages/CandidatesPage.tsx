import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
// Removed virtualization to avoid invalid hook call
import { api } from "../api";
import { PillRow } from "../components/PillRow";



export default function CandidatesPage() {
	const [search, setSearch] = useState("");
	const [stage, setStage] = useState("");
	const [page, setPage] = useState(1);
	const pageSize = 100;
	const queryKey = useMemo(() => ["candidates", { search, stage, page, pageSize }], [search, stage, page]);
	const { data, isLoading, isError, error } = useQuery({
		queryKey,
		queryFn: () => api.getCandidates({ search, stage, page, pageSize }),
		staleTime: 5_000,
	});

	return (
	<div style={{ padding: 0, background: '#36454F', minHeight: '100vh' }}>
			<div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gap: 32 }}>
				<div
					style={{
						background: '#fff',
						borderRadius: 18,
						boxShadow: '0 8px 32px #0003',
						padding: 32,
						minWidth: 320,
						maxWidth: 420,
						width: '100%',
						boxSizing: 'border-box',
						marginTop: window.innerWidth <= 600 ? 0 : 40
					}}
				>
				<h2 style={{ fontSize: 32, fontWeight: 700, color: '#18181b', marginBottom: 24, textAlign: 'center' }}>Candidates</h2>
				<div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
					<input
						value={search}
						onChange={e => { setPage(1); setSearch(e.target.value); }}
						placeholder="Search name or email"
						style={{
							fontSize: 16,
							padding: '10px 16px',
							borderRadius: 9999,
							border: '1.5px solid #22c55e',
							outline: 'none',
							boxShadow: '0 2px 8px #22c55e22',
							background: '#fff',
							color: '#18181b',
							transition: 'border 0.2s, box-shadow 0.2s',
						}}
					/>
					   <div style={{ position: 'relative', display: 'inline-block' }}>
						   <select
							   value={stage}
							   onChange={e => { setPage(1); setStage(e.target.value); }}
							   style={{
								   fontSize: 16,
								   padding: '10px 38px 10px 16px',
								   borderRadius: 9999,
								   border: '2px solid #ff5722',
								   outline: 'none',
								   background: '#fff',
								   color: '#18181b',
								   fontWeight: 600,
								   boxShadow: '0 2px 8px #ff572222',
								   appearance: 'none',
								   WebkitAppearance: 'none',
								   MozAppearance: 'none',
								   cursor: 'pointer',
								   minWidth: 140,
								   transition: 'border 0.2s, box-shadow 0.2s',
							   }}
						   >
							   <option value="">All stages</option>
							   <option value="applied">Applied</option>
							   <option value="screening">Screening</option>
							   <option value="interview">Interview</option>
							   <option value="offer">Offer</option>
							   <option value="hired">Hired</option>
							   <option value="rejected">Rejected</option>
						   </select>
						   <span style={{
							   position: 'absolute',
							   right: 16,
							   top: '50%',
							   transform: 'translateY(-50%)',
							   pointerEvents: 'none',
							   color: '#ff5722',
							   fontSize: 18,
							   fontWeight: 700,
							   userSelect: 'none',
						   }}>▼</span>
					   </div>
				</div>
				{isLoading && <div style={{ color: '#18181b', textAlign: 'center' }}>Loading...</div>}
				{isError && <div style={{ color: 'red', textAlign: 'center' }}>{(error as Error).message}</div>}
				{data && (
					<>
						<ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 16, maxHeight: 520, overflow: 'auto' }}>
							{data.items.map((c, idx) => (
								<li key={c.id} style={{ background: '#f3f4f6', border: '1px solid #eee', borderRadius: 14, boxShadow: '0 2px 8px #0001', padding: 14 }}>
									<PillRow 
										index={idx} 
										title={c.name} 
										subtitle={c.email} 
										right={
											<a 
												href={`#/candidates/${c.id}`}
												style={{
													textDecoration: 'none',
													color: '#22c55e',
													fontWeight: 600,
													padding: '8px 18px',
													borderRadius: 9999,
													background: '#e0fbe6',
													boxShadow: '0 2px 8px #22c55e22',
													position: 'relative',
													overflow: 'hidden',
													transition: 'transform 0.18s cubic-bezier(.4,2,.6,1), box-shadow 0.18s',
													display: 'inline-block',
												}}
												onMouseOver={e => {
													e.currentTarget.style.transform = 'scale(1.08)';
													e.currentTarget.style.boxShadow = '0 6px 24px #22c55e44';
												}}
												onMouseOut={e => {
													e.currentTarget.style.transform = 'scale(1)';
													e.currentTarget.style.boxShadow = '0 2px 8px #22c55e22';
												}}
											>
												<span style={{ position: 'relative', zIndex: 1 }}>Open</span>
											</a>
										}
									/>
								</li>
							))}
						</ul>
						<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 18, justifyContent: 'center' }}>
							<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
							<div style={{ color: '#18181b' }}>Page {data.page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</div>
							<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} disabled={data.page * data.pageSize >= data.total} onClick={() => setPage(p => p + 1)}>Next</button>
						</div>
					</>
				)}
			</div>
		</div>
	</div>
	);
}


