import React from "react";
import type { Assessment } from "../types";

interface AssessmentPreviewProps {
  assessment: Assessment;
}

export const AssessmentPreview: React.FC<AssessmentPreviewProps> = ({ assessment }) => {
  return (
    <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px #22c55e22', padding: 24, marginTop: 24, maxWidth: 420, width: '100%' }}>
      <h3 style={{ color: '#22c55e', fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Assessment Preview</h3>
      {assessment.sections.length === 0 && <div style={{ color: '#888' }}>No sections yet.</div>}
      {assessment.sections.map(section => (
        <div key={section.id} style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 18, color: '#18181b', marginBottom: 8 }}>{section.title || <span style={{ color: '#bbb' }}>Untitled Section</span>}</div>
          <div style={{ display: 'grid', gap: 14 }}>
            {section.questions.map(q => (
              <div key={q.id} style={{ background: '#f8fafc', border: '1.5px solid #22c55e', borderRadius: 10, padding: 12, fontSize: 16, color: '#18181b', fontWeight: 500 }}>
                <div style={{ marginBottom: 6 }}>
                  {q.label || <span style={{ color: '#bbb' }}>Untitled Question</span>}
                  {q.required && <span style={{ color: '#ef4444', marginLeft: 6 }}>*</span>}
                </div>
                {q.type === 'short_text' && <input type="text" disabled placeholder="Short answer..." style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15 }} />}
                {q.type === 'long_text' && <textarea disabled placeholder="Long answer..." style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15, minHeight: 60 }} />}
                {q.type === 'numeric' && <input type="number" disabled placeholder="Numeric answer..." style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 15 }} />}
                {q.type === 'single_choice' && Array.isArray((q as any).options) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(q as any).options.map((opt: string, idx: number) => (
                      <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input type="radio" disabled name={q.id} /> {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'multi_choice' && Array.isArray((q as any).options) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(q as any).options.map((opt: string, idx: number) => (
                      <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input type="checkbox" disabled /> {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'file' && <input type="file" disabled style={{ width: '100%' }} />}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
