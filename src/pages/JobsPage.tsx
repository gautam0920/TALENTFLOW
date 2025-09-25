import { useMemo, useState } from "react";
import { useToast } from "../ui/Toaster";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { api } from "../api";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { JobFormModal } from "../components/JobFormModal";
import { PillRow } from "../components/PillRow";

export default function JobsPage() {
	const { notify } = useToast();
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const pageSize = 10;
	const qc = useQueryClient();
	const queryKey = useMemo(() => ["jobs", { search, page, pageSize }], [search, page]);
	const { data, isLoading, isError, error } = useQuery({
		queryKey,
		queryFn: () => api.getJobs({ search, page, pageSize, sort: "order" }),
		staleTime: 5_000,
	});

	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

	// Optimistic reorder
	const mutation = useMutation({
		mutationFn: ({ id, fromOrder, toOrder }: { id: string; fromOrder: number; toOrder: number }) =>
			api.reorderJob(id, fromOrder, toOrder),
		onMutate: async ({ fromOrder, toOrder }) => {
			await qc.cancelQueries({ queryKey });
			const previous = qc.getQueryData<any>(queryKey);
			if (!previous) return { previous };
			const items = previous.items.slice().sort((a: any, b: any) => a.order - b.order);
			const fromIndex = items.findIndex((j: any) => j.order === fromOrder);
			const toIndex = Math.max(0, Math.min(items.length - 1, toOrder));
			const moved = arrayMove(items, fromIndex, toIndex).map((j: any, idx: number) => ({ ...j, order: idx }));
			qc.setQueryData(queryKey, { ...previous, items: moved });
			return { previous };
		},
		onError: (_err, _vars, context) => {
			if (context?.previous) qc.setQueryData(queryKey, context.previous);
		},
		onSettled: () => {
			qc.invalidateQueries({ queryKey });
		},
	});

	function handleDragEnd(event: any) {
		const { active, over } = event;
		if (!over || active.id === over.id || !data) return;
		const items = data.items.slice().sort((a: any, b: any) => a.order - b.order);
		const fromIndex = items.findIndex(j => j.id === active.id);
		const toIndex = items.findIndex(j => j.id === over.id);
		if (fromIndex === -1 || toIndex === -1) return;
		mutation.mutate({ id: active.id, fromOrder: fromIndex, toOrder: toIndex });
	}

	const [modalOpen, setModalOpen] = useState(false);
	const [editing, setEditing] = useState<any | null>(null);

	async function handleCreate(values: any) {
		await api.createJob(values);
		qc.invalidateQueries({ queryKey: ["jobs"] });
		notify({ message: "Job created successfully!", type: "success" });
	}

	async function handleEdit(values: any) {
		await api.updateJob(editing.id, values);
		setEditing(null);
		qc.invalidateQueries({ queryKey: ["jobs"] });
	}

	return (
	<div style={{ padding: 0, background: '#36454F', minHeight: '100vh' }}>
		<div style={{ width: '100%', padding: '0 8px', margin: '0 auto', display: 'grid', gap: 32 }}>
			<div
				style={{
					background: '#fff',
					borderRadius: 18,
					boxShadow: '0 8px 32px #0003',
									padding: window.innerWidth <= 600 ? '10px 2px' : 16,
									width: '100%',
													maxWidth: 420,
					boxSizing: 'border-box',
					marginTop: window.innerWidth <= 600 ? 0 : 40
				}}
			>
				<h2 style={{ fontSize: 32, fontWeight: 700, color: '#18181b', marginBottom: 24, textAlign: 'center' }}>Jobs</h2>
				<div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
					<input
						value={search}
						placeholder="Search jobs"
						onChange={e => {
// ...existing code...
							setPage(1);
							setSearch(e.target.value);
						}}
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
					<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={() => qc.invalidateQueries({ queryKey: ["jobs"] })}>Refresh</button>
					<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={() => { setEditing(null); setModalOpen(true); }}>New Job</button>
				</div>
				{isLoading && <div style={{ color: '#18181b', textAlign: 'center' }}>Loading...</div>}
				{isError && <div style={{ color: 'red', textAlign: 'center' }}>{(error as Error).message}</div>}
				{data && (
					<>
						<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
							<SortableContext items={data.items.map(j => j.id)} strategy={verticalListSortingStrategy}>
								<ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 16, maxHeight: 520, overflow: 'auto' }}>
									{data.items.map((job, idx) => (
										<li id={job.id} key={job.id} style={{ background: '#f3f4f6', border: '1px solid #eee', borderRadius: 14, boxShadow: '0 2px 8px #0001', padding: 14 }}>
											<>
												<PillRow
													index={idx}
													title={job.title}
													subtitle={job.slug}
													right={
														<div style={{ display: 'flex', gap: 6 }}>
															<a href={`#/jobs/${job.id}`} style={{ textDecoration: 'none', color: '#22c55e', fontWeight: 600 }}>Open</a>
															<button 
																style={{ 
																	background: '#ff5722', 
																	color: '#fff', 
																	border: 'none', 
																	borderRadius: 8, 
																	padding: '6px 16px', 
																	fontWeight: 600, 
																	fontSize: 15, 
																	cursor: 'pointer', 
																	boxShadow: '0 2px 8px #ff572233',
																	transition: 'background 0.2s, box-shadow 0.2s',
																}} 
																onMouseOver={e => (e.currentTarget.style.background = '#d84315')} 
																onMouseOut={e => (e.currentTarget.style.background = '#ff5722')} 
																onFocus={e => (e.currentTarget.style.background = '#d84315')} 
																onBlur={e => (e.currentTarget.style.background = '#ff5722')} 
																onClick={() => { setEditing(job); setModalOpen(true); }}
															>Edit</button>
															<button 
																style={{ 
																	background: job.status === 'active' ? '#64748b' : '#22c55e', 
																	color: '#fff', 
																	border: 'none', 
																	borderRadius: 8, 
																	padding: '6px 16px', 
																	fontWeight: 600, 
																	fontSize: 15, 
																	cursor: 'pointer', 
																	boxShadow: '0 2px 8px #64748b33',
																	transition: 'background 0.2s, box-shadow 0.2s',
																}} 
																onMouseOver={e => (e.currentTarget.style.background = job.status === 'active' ? '#334155' : '#16a34a')} 
																onMouseOut={e => (e.currentTarget.style.background = job.status === 'active' ? '#64748b' : '#22c55e')} 
																onFocus={e => (e.currentTarget.style.background = job.status === 'active' ? '#334155' : '#16a34a')} 
																onBlur={e => (e.currentTarget.style.background = job.status === 'active' ? '#64748b' : '#22c55e')} 
																onClick={async () => { await api.updateJob(job.id, { status: job.status === 'active' ? 'archived' : 'active' }); qc.invalidateQueries({ queryKey: ["jobs"] }); }}
															>
																{job.status === 'active' ? 'Archive' : 'Unarchive'}
															</button>
														</div>
													}
												/>
											</>
										</li>
								))}
							</ul>
						</SortableContext>
					</DndContext>
					<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 18, justifyContent: 'center' }}>
							<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
							<div style={{ color: '#18181b' }}>Page {data.page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</div>
							<button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} disabled={data.page * data.pageSize >= data.total} onClick={() => setPage(p => p + 1)}>Next</button>
						</div>
					</>
				)}
				<JobFormModal
					open={modalOpen}
					onClose={() => { setModalOpen(false); setEditing(null); }}
					initial={editing}
					onSubmit={editing ? handleEdit : handleCreate}
				/>
			</div>
		</div>
	</div>
	);
}


