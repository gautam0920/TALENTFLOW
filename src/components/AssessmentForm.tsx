import React, { useState } from "react";
import type { Assessment, AssessmentQuestion } from "../types";

interface AssessmentFormProps {
  assessment: Assessment;
  onSubmit?: (values: Record<string, any>) => void;
}

function shouldShowQuestion(q: AssessmentQuestion, values: Record<string, any>) {
  if (!q.condition) return true;
  const { questionId, operator, value } = q.condition;
  const answer = values[questionId];
  switch (operator) {
    case "eq": return answer === value;
    case "neq": return answer !== value;
    case "gt": return typeof answer === 'number' && typeof value === 'number' && answer > value;
    case "lt": return typeof answer === 'number' && typeof value === 'number' && answer < value;
    case "includes": return Array.isArray(answer) && answer.includes(value);
    default: return true;
  }
}

export const AssessmentForm: React.FC<AssessmentFormProps> = ({ assessment, onSubmit }) => {
  const [values, setValues] = useState<Record<string, any>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  function validate(q: AssessmentQuestion, val: any) {
    if (q.required && (val === undefined || val === null || val === "" || (Array.isArray(val) && val.length === 0))) {
      return "Required";
    }
    if (q.type === "short_text" && q.maxLength && val && val.length > q.maxLength) {
      return `Max length is ${q.maxLength}`;
    }
    if (q.type === "long_text" && q.maxLength && val && val.length > q.maxLength) {
      return `Max length is ${q.maxLength}`;
    }
    if (q.type === "numeric") {
      if (q.min !== undefined && val < q.min) return `Min is ${q.min}`;
      if (q.max !== undefined && val > q.max) return `Max is ${q.max}`;
    }
    return null;
  }

  function handleChange(q: AssessmentQuestion, val: any) {
    setValues(v => ({ ...v, [q.id]: val }));
    setTouched(t => ({ ...t, [q.id]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    // Validate all
    const errors: Record<string, string> = {};
    assessment.sections.forEach(sec => {
      sec.questions.forEach(q => {
        if (shouldShowQuestion(q, values)) {
          const err = validate(q, values[q.id]);
          if (err) errors[q.id] = err;
        }
      });
    });
    if (Object.keys(errors).length === 0 && onSubmit) {
      onSubmit(values);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px #22c55e22', padding: 24, marginTop: 24, maxWidth: 420, width: '100%' }}>
      <h3 style={{ color: '#22c55e', fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Assessment Form (Preview)</h3>
      {assessment.sections.length === 0 && <div style={{ color: '#888' }}>No sections yet.</div>}
      {assessment.sections.map(section => (
        <div key={section.id} style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 18, color: '#18181b', marginBottom: 8 }}>{section.title || <span style={{ color: '#bbb' }}>Untitled Section</span>}</div>
          <div style={{ display: 'grid', gap: 14 }}>
            {section.questions.map(q => shouldShowQuestion(q, values) && (
              <div key={q.id} style={{ background: '#f8fafc', border: '1.5px solid #22c55e', borderRadius: 10, padding: 12, fontSize: 16, color: '#18181b', fontWeight: 500 }}>
                <div style={{ marginBottom: 6 }}>
                  {q.label || <span style={{ color: '#bbb' }}>Untitled Question</span>}
                  {q.required && <span style={{ color: '#ef4444', marginLeft: 6 }}>*</span>}
                </div>
                {q.type === 'short_text' && (
                  <input
                    type="text"
                    value={values[q.id] || ''}
                    onChange={e => handleChange(q, e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, [q.id]: true }))}
                    placeholder="Short answer..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15 }}
                  />
                )}
                {q.type === 'long_text' && (
                  <textarea
                    value={values[q.id] || ''}
                    onChange={e => handleChange(q, e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, [q.id]: true }))}
                    placeholder="Long answer..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15, minHeight: 60 }}
                  />
                )}
                {q.type === 'numeric' && (
                  <input
                    type="number"
                    value={values[q.id] || ''}
                    onChange={e => handleChange(q, e.target.value === '' ? '' : Number(e.target.value))}
                    onBlur={() => setTouched(t => ({ ...t, [q.id]: true }))}
                    placeholder="Numeric answer..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15 }}
                  />
                )}
                {q.type === 'single_choice' && Array.isArray((q as any).options) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(q as any).options.map((opt: string, idx: number) => (
                      <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="radio"
                          name={q.id}
                          checked={values[q.id] === opt}
                          onChange={() => handleChange(q, opt)}
                          onBlur={() => setTouched(t => ({ ...t, [q.id]: true }))}
                        /> {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'multi_choice' && Array.isArray((q as any).options) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(q as any).options.map((opt: string, idx: number) => (
                      <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={Array.isArray(values[q.id]) && values[q.id].includes(opt)}
                          onChange={e => {
                            let arr = Array.isArray(values[q.id]) ? values[q.id] : [];
                            if (e.target.checked) arr = [...arr, opt];
                            else arr = arr.filter((v: string) => v !== opt);
                            handleChange(q, arr);
                          }}
                          onBlur={() => setTouched(t => ({ ...t, [q.id]: true }))}
                        /> {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'file' && (
                  <input type="file" disabled style={{ width: '100%' }} />
                )}
                {/* Validation error */}
                {(touched[q.id] || submitted) && validate(q, values[q.id]) && (
                  <div style={{ color: '#ef4444', fontSize: 13, marginTop: 4 }}>{validate(q, values[q.id])}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button type="submit" style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 9999, padding: '10px 28px', fontWeight: 700, fontSize: 17, cursor: 'pointer', boxShadow: '0 2px 8px #22c55e22', marginTop: 8 }}>Submit</button>
    </form>
  );
};
