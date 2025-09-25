import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { api } from "../api";
import type { CandidateStage } from "../types";

const STAGES: CandidateStage[] = ["applied", "screening", "interview", "offer", "hired", "rejected"];

export default function CandidatesKanbanPage() {
    const pageSize = 2000;
    const queryKey = useMemo(() => ["candidates", { search: "", stage: "", page: 1, pageSize }], []);
    const { data } = useQuery({ queryKey, queryFn: () => api.getCandidates({ page: 1, pageSize }) });
    const qc = useQueryClient();
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const mutation = useMutation({
        mutationFn: ({ id, stage }: { id: string; stage: CandidateStage }) => api.updateCandidate(id, { stage }),
        onMutate: async ({ id, stage }) => {
            await qc.cancelQueries({ queryKey });
            const previous = qc.getQueryData<any>(queryKey);
            if (!previous) return { previous };
            const items = previous.items.map((c: any) => (c.id === id ? { ...c, stage } : c));
            qc.setQueryData(queryKey, { ...previous, items });
            return { previous };
        },
        onError: (_err, _vars, ctx) => {
            if (ctx?.previous) qc.setQueryData(queryKey, ctx.previous);
        },
        onSettled: () => {
            qc.invalidateQueries({ queryKey });
        },
    });

    function handleDragEnd(e: DragEndEvent) {
        const overId = e.over?.id as string | undefined;
        const activeId = e.active.id as string;
        if (!overId) return;
        // overId is stage column id when dropped onto a column header area
        if (STAGES.includes(overId as CandidateStage)) {
            mutation.mutate({ id: activeId, stage: overId as CandidateStage });
        }
    }

    const grouped = useMemo(() => {
        const map: Record<CandidateStage, any[]> = {
            applied: [], screening: [], interview: [], offer: [], hired: [], rejected: []
        };
        if (data?.items) {
            for (const c of data.items) map[c.stage as CandidateStage].push(c);
        }
        return map;
    }, [data]);

    return (
        <div style={{ width: '100%', padding: '0 8px', maxWidth: '100vw', overflowX: 'auto' }}>
            <h2>Candidates Kanban</h2>
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(180px, 1fr))", gap: 12, minWidth: 1100 }}>
                    {STAGES.map(stage => (
                        <div key={stage} id={stage} style={{ background: "#fafafa", border: "1px solid #eee", borderRadius: 8, padding: 8, minHeight: 500 }}>
                            <div id={stage} style={{ fontWeight: 600, marginBottom: 8, textTransform: "capitalize" }}>{stage}</div>
                            <SortableContext items={(grouped[stage] || []).map(c => c.id)} strategy={verticalListSortingStrategy}>
                                <div style={{ display: "grid", gap: 8 }}>
                                    {(grouped[stage] || []).map(c => (
                                        <div key={c.id} id={c.id} style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 6, padding: 8 }}>
                                            <div style={{ fontWeight: 500 }}>{c.name}</div>
                                            <div style={{ fontSize: 12, color: "#666" }}>{c.email}</div>
                                        </div>
                                    ))}
                                </div>
                            </SortableContext>
                        </div>
                    ))}
                </div>
            </DndContext>
        </div>
    );
}


