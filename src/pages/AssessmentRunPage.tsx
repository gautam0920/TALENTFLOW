import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { api } from "../api";
import type { AssessmentQuestion } from "../types";

export default function AssessmentRunPage() {
    const { jobId, candidateId } = useParams();
    const { data } = useQuery({ queryKey: ["assessment", jobId], queryFn: () => api.getAssessment(jobId!), enabled: !!jobId });
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const submit = useMutation({
        mutationFn: () => api.submitAssessment(jobId!, { candidateId: candidateId!, jobId: jobId!, answers }),
    });

    if (!data) return <div style={{ width: '100%', padding: '0 8px' }}>Loading...</div>;

    function visible(q: AssessmentQuestion): boolean {
        if (!q.condition) return true;
        const left = answers[q.condition.questionId];
        const right = q.condition.value as any;
        switch (q.condition.operator) {
            case "eq": return left === right;
            case "neq": return left !== right;
            case "includes": return Array.isArray(left) && left.includes(right);
            case "gt": return Number(left) > Number(right);
            case "lt": return Number(left) < Number(right);
            default: return true;
        }
    }

    function requiredValid(q: AssessmentQuestion): boolean {
        if (!q.required || !visible(q)) return true;
        const v = answers[q.id];
        if (q.type === "multi_choice") return Array.isArray(v) && v.length > 0;
        return v !== undefined && v !== null && String(v).length > 0;
    }

    const allValid = data.sections.every(s => s.questions.every(requiredValid));

    return (
        <div style={{ width: '100%', padding: '0 8px', maxWidth: 420, margin: '0 auto' }}>
            <h2>Assessment</h2>
            {data.sections.map(sec => (
                <div key={sec.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12, marginBottom: 12 }}>
                    <h3>{sec.title}</h3>
                    <div style={{ display: "grid", gap: 10 }}>
                        {sec.questions.filter(visible).map(q => (
                            <div key={q.id}>
                                <div style={{ fontWeight: 500 }}>{q.label}{q.required ? " *" : ""}</div>
                                {q.type === "short_text" && (
                                    <input value={answers[q.id] || ""} onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })} />
                                )}
                                {q.type === "long_text" && (
                                    <textarea value={answers[q.id] || ""} onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })} />
                                )}
                                {q.type === "numeric" && (
                                    <input type="number" value={answers[q.id] ?? ""} onChange={e => setAnswers({ ...answers, [q.id]: e.target.valueAsNumber })} />
                                )}
                                {q.type === "single_choice" && (
                                    <select value={answers[q.id] ?? ""} onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}>
                                        <option value="">Select...</option>
                                        {(q as any).options.map((o: string) => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                )}
                                {q.type === "multi_choice" && (
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                        {(q as any).options.map((o: string) => (
                                            <label key={o} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                                <input type="checkbox" checked={Array.isArray(answers[q.id]) && answers[q.id].includes(o)} onChange={(e) => {
                                                    const prev: string[] = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                                                    const next = e.target.checked ? [...prev, o] : prev.filter(x => x !== o);
                                                    setAnswers({ ...answers, [q.id]: next });
                                                }} />
                                                {o}
                                            </label>
                                        ))}
                                    </div>
                                )}
                                {q.type === "file" && (
                                    <input type="file" disabled />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            <button disabled={!allValid || submit.isPending} onClick={() => submit.mutate()}>Submit</button>
        </div>
    );
}



