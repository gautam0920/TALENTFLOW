import { useEffect, useState } from "react";
import { useToast } from "../ui/Toaster";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { api } from "../api";
import type { Assessment, AssessmentQuestion, AssessmentSection } from "../types";
import { AssessmentPreview } from "../components/AssessmentPreview";
import { AssessmentForm } from "../components/AssessmentForm";

function newSection(): AssessmentSection { return { id: crypto.randomUUID(), title: "New Section", questions: [] }; }
function newShort(): AssessmentQuestion { return { id: crypto.randomUUID(), type: "short_text", label: "Short text", required: false, maxLength: 200 } as any }

export default function AssessmentBuilderPage() {
    const { jobId } = useParams<{ jobId: string }>();
    const queryClient = useQueryClient();
    const toast = useToast();
    const [draft, setDraft] = useState<Assessment>({ jobId: jobId || '', sections: [newSection()] });

    // Fetch assessment if exists
    const { data } = useQuery<Assessment>({
        queryKey: ["assessment", jobId],
        queryFn: jobId ? () => api.getAssessment(jobId) : undefined,
        enabled: !!jobId,
    });

    // Update draft when data loads
    useEffect(() => {
        if (data) setDraft(data);
    }, [data]);

    // Save mutation
    const save = useMutation({
        mutationFn: (a: Assessment) => api.saveAssessment(a.jobId, a),
        onSuccess: () => {
            toast.notify({ message: "Assessment saved!", type: "success" });
            queryClient.invalidateQueries({ queryKey: ["assessment", jobId] });
        },
        onError: (e: any) => toast.notify({ message: e.message || "Failed to save", type: "error" })
    });

        // Add section handler
        function addSection() {
                setDraft(d => ({ ...d, sections: [...d.sections, newSection()] }));
        }
        // Add short question handler
        function addShort(sectionId: string) {
                setDraft(d => ({
                        ...d,
                        sections: d.sections.map(s =>
                                s.id === sectionId
                                        ? { ...s, questions: [...s.questions, newShort()] }
                                        : s
                        )
                }));
        }

        return (
            <>
                <div style={{ width: '100%', padding: '0 8px', background: '#36454F', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '100%', maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32, alignItems: 'center', padding: '0 0 32px 0' }}>
                        <div
                            style={{
                                background: 'rgba(255,255,255,0.92)',
                                borderRadius: 26,
                                boxShadow: '0 8px 32px #22c55e33, 0 1.5px 0 #fff',
                                border: '2.5px solid #22c55e',
                                width: '100%',
                                maxWidth: 420,
                                minWidth: 0,
                                boxSizing: 'border-box',
                                marginTop: window.innerWidth <= 600 ? 0 : 40,
                                backdropFilter: 'blur(10px)',
                                WebkitBackdropFilter: 'blur(10px)',
                                transition: 'box-shadow 0.2s, border 0.2s',
                                overflow: 'hidden',
                                position: 'relative',
                                marginLeft: 0,
                                marginRight: 0,
                            }}
                        >
                            {/* Gradient header with icon */}
                            <div style={{
                                background: 'linear-gradient(90deg, #22c55e 0%, #4df94a 100%)',
                                padding: '28px 0 18px 0',
                                borderTopLeftRadius: 26,
                                borderTopRightRadius: 26,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                boxShadow: '0 2px 12px #22c55e33',
                            }}>
                                <div style={{
                                    width: 54,
                                    height: 54,
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.7)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 8,
                                    boxShadow: '0 2px 8px #22c55e22',
                                }}>
                                    <span role="img" aria-label="assessment" style={{ fontSize: 32 }}>📝</span>
                                </div>
                                <h2 style={{
                                    fontSize: 28,
                                    fontWeight: 800,
                                    color: '#18181b',
                                    margin: 0,
                                    fontFamily: 'Poppins, Segoe UI, Arial, sans-serif',
                                    letterSpacing: 0.5,
                                    textShadow: '0 2px 12px #fff8',
                                }}>Assessment Builder</h2>
                                <div style={{
                                    fontSize: 15,
                                    color: '#1e293b',
                                    fontWeight: 500,
                                    marginTop: 2,
                                    marginBottom: 0,
                                    fontFamily: 'Poppins, Segoe UI, Arial, sans-serif',
                                    opacity: 0.85,
                                    textShadow: '0 1px 8px #22c55e22',
                                }}>
                                    Create, organize, and customize your assessments with sections and questions.
                                </div>
                            </div>
                            {/* Subtle background pattern */}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 0,
                                pointerEvents: 'none',
                                background: 'repeating-linear-gradient(135deg, #e0ffe6 0 2px, transparent 2px 24px)',
                                opacity: 0.13,
                            }} />
                            {/* Main content */}
                            <div style={{ display: 'grid', gap: 18, padding: 24, zIndex: 1, position: 'relative' }}>
                                {/* Main content grid and all section/question rendering */}
                                                                                {draft.sections.map(sec => (
                                                                                                        <div key={sec.id} style={{ background: '#f3f4f6', border: '1.5px solid #ff5722', borderRadius: 14, boxShadow: '0 2px 8px #ff572222', padding: '18px 10px', marginBottom: 6, width: '100%', maxWidth: 420, marginLeft: 0, marginRight: 0, boxSizing: 'border-box' }}>
                                                                                                            <input
                                                                                                                value={sec.title === 'New Section' ? '' : sec.title}
                                                                                                                placeholder="New Section"
                                                                                                                onFocus={e => {
                                                                                                                    if (e.target.value === 'New Section') {
                                                                                                                        setDraft({ ...draft, sections: draft.sections.map(s => s.id === sec.id ? { ...s, title: '' } : s) });
                                                                                                                    }
                                                                                                                }}
                                                                                                                onChange={e => setDraft({ ...draft, sections: draft.sections.map(s => s.id === sec.id ? { ...s, title: e.target.value } : s) })}
                                                                                                                style={{
                                                                                                                    fontSize: 18,
                                                                                                                    fontWeight: 600,
                                                                                                                    color: '#18181b',
                                                                                                                    background: '#fff',
                                                                                                                    border: '1.5px solid #22c55e',
                                                                                                                    borderRadius: 9999,
                                                                                                                    padding: '8px 16px',
                                                                                                                    marginBottom: 10,
                                                                                                                    width: '100%',
                                                                                                                    outline: 'none',
                                                                                                                    boxShadow: '0 2px 8px #22c55e22',
                                                                                                                    transition: 'border 0.2s, box-shadow 0.2s',
                                                                                                                }}
                                                                                                            />
                                        <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
                                            {sec.questions.map(q => (
                                                <div key={q.id} style={{ background: '#fff', border: '1.5px solid #22c55e', borderRadius: 10, padding: 12, fontSize: 16, color: '#18181b', fontWeight: 500, boxShadow: '0 1px 4px #22c55e11', display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <span style={{ background: '#22c55e', color: '#fff', borderRadius: 6, padding: '2px 10px', fontSize: 13, fontWeight: 700 }}>{q.type.replace('_', ' ').toUpperCase()}</span>
                                                                                {q.type === 'short_text' ? (
                                                                                    <input
                                                                                        value={q.label === 'Short text' ? '' : q.label}
                                                                                        placeholder="Short text"
                                                                                        onFocus={e => {
                                                                                            if (e.target.value === 'Short text') {
                                                                                                setDraft({
                                                                                                    ...draft,
                                                                                                    sections: draft.sections.map(s =>
                                                                                                        s.id === sec.id
                                                                                                            ? {
                                                                                                                ...s,
                                                                                                                questions: s.questions.map(qq =>
                                                                                                                    qq.id === q.id ? { ...qq, label: '' } : qq
                                                                                                                )
                                                                                                            }
                                                                                                            : s
                                                                                                    ),
                                                                                                    jobId: draft.jobId
                                                                                                });
                                                                                            }
                                                                                        }}
                                                                                        onChange={e => setDraft({
                                                                                            ...draft,
                                                                                            sections: draft.sections.map(s =>
                                                                                                s.id === sec.id
                                                                                                    ? {
                                                                                                        ...s,
                                                                                                        questions: s.questions.map(qq =>
                                                                                                            qq.id === q.id ? { ...qq, label: e.target.value } : qq
                                                                                                        )
                                                                                                    }
                                                                                                    : s
                                                                                            ),
                                                                                            jobId: draft.jobId
                                                                                        })}
                                                                                        style={{
                                                                                            fontSize: 16,
                                                                                            color: '#18181b',
                                                                                            background: '#f8fafc',
                                                                                            border: '1.5px solid #22c55e',
                                                                                            borderRadius: 9999,
                                                                                            padding: '6px 14px',
                                                                                            outline: 'none',
                                                                                            boxShadow: '0 2px 8px #22c55e22',
                                                                                            transition: 'border 0.2s, box-shadow 0.2s',
                                                                                            width: 220,
                                                                                        }}
                                                                                    />
                                                                                ) : (
                                                                                    <span>{q.label}</span>
                                                                                )}
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                                            <button
                                                onClick={() => addShort(sec.id)}
                                                style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '8px 18px', fontWeight: 600, fontSize: 15, cursor: 'pointer', boxShadow: '0 2px 8px #22c55e22' }}
                                            >+ Short Text</button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={addSection}
                                    style={{ background: '#ff5722', color: '#fff', border: 'none', borderRadius: 9999, padding: '10px 22px', fontWeight: 700, fontSize: 16, cursor: 'pointer', boxShadow: '0 2px 8px #ff572222', marginTop: 8 }}
                                >+ Add Section</button>
                            </div>
                            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => save.mutate(draft)}
                                    disabled={save.isPending}
                                    style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '10px 28px', fontWeight: 700, fontSize: 17, cursor: 'pointer', boxShadow: '0 2px 8px #22c55e22', opacity: save.isPending ? 0.7 : 1 }}
                                >Save</button>
                            </div>
                        </div>
                        {/* Live preview pane below builder */}
                        <AssessmentPreview assessment={draft} />
                        {/* Runtime form with validation and conditional logic */}
                        <AssessmentForm assessment={draft} />
                    </div>
                </div>
            </>
        );
}



