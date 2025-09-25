import React, { useState } from "react";

interface MentionTextareaProps {
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
}

export const MentionTextarea: React.FC<MentionTextareaProps> = ({ value, onChange, suggestions }) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filtered, setFiltered] = useState<string[]>([]);
  const [mentionStart, setMentionStart] = useState<number | null>(null);

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    onChange(val);
    const pos = e.target.selectionStart;
    const lastAt = val.lastIndexOf("@", pos - 1);
    if (lastAt !== -1 && (lastAt === 0 || /\s/.test(val[lastAt - 1]))) {
      const afterAt = val.slice(lastAt + 1, pos);
      setMentionStart(lastAt);
      setFiltered(suggestions.filter(s => s.toLowerCase().startsWith(afterAt.toLowerCase())));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setMentionStart(null);
    }
  }

  function handleSuggestionClick(s: string) {
    if (mentionStart === null) return;
    const before = value.slice(0, mentionStart + 1);
    const after = value.slice(mentionStart + 1);
    const match = after.match(/\w*/);
    const end = match ? match[0].length : 0;
    const newValue = before + s + value.slice(mentionStart + 1 + end);
    onChange(newValue);
    setShowSuggestions(false);
    setMentionStart(null);
  }

  return (
    <div style={{ position: 'relative' }}>
      <textarea
        value={value}
        onChange={handleInput}
        placeholder="Add a note... Use @ to mention."
        style={{ width: '100%', minHeight: 60, borderRadius: 8, border: '1.5px solid #22c55e', padding: 10, fontSize: 15, resize: 'vertical' }}
      />
      {showSuggestions && filtered.length > 0 && (
        <div style={{ position: 'absolute', left: 0, top: '100%', background: '#fff', border: '1.5px solid #22c55e', borderRadius: 8, boxShadow: '0 2px 8px #22c55e22', zIndex: 10, marginTop: 2, minWidth: 120 }}>
          {filtered.map(s => (
            <div key={s} style={{ padding: '8px 14px', cursor: 'pointer', color: '#18181b', fontWeight: 500 }} onMouseDown={() => handleSuggestionClick(s)}>{s}</div>
          ))}
        </div>
      )}
    </div>
  );
};
