"use client";
import { useRef } from "react";
export function ReplyBox({ disabled, owner = false }) {
  const field = useRef(null);
  function insert(value) {
    const el = field.current;
    if (el.value.length - el.selectionEnd + el.selectionStart + value.length > el.maxLength) return;
    el.setRangeText(value, el.selectionStart, el.selectionEnd, "end");
    el.focus();
  }
  return (
    <>
      <label>
        {owner ? "博主回复" : "留言"}
        <textarea
          ref={field}
          name="body"
          required
          disabled={disabled}
          maxLength={800}
          rows={3}
          placeholder={owner ? "回复将以博主身份直接公开" : "写下你的想法…"}
        />
      </label>
      <div className="emoji-row" role="group" aria-label="插入表情">
        {["😊", "😂", "🥹", "🤔", "👍", "🎉", "❤️", "🐾"].map((icon) => (
          <button
            key={icon}
            type="button"
            disabled={disabled}
            onClick={() => insert(icon)}
            aria-label={"插入 " + icon}
          >
            {icon}
          </button>
        ))}
      </div>
    </>
  );
}
