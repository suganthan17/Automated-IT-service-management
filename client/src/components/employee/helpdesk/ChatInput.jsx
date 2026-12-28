
import { Send, LoaderCircle } from "lucide-react";

const ChatInput = ({
  value,
  onChange,
  onSend,
  loading,
  disabled
}) => {

  const handleKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();

      if (value.trim() && !loading && !disabled) {
        onSend();
      }
    }
  };

  return (
    <div className="shrink-0 border-t
      border-zinc-200 bg-white px-4 py-3">

      <form
        onSubmit={(e) => {
          e.preventDefault();

          if (!loading && !disabled && value.trim()) {
            onSend();
          }
        }}
        className="flex items-end gap-2.5
          rounded-lg border border-zinc-200
          bg-zinc-50 px-3 py-2
          focus-within:border-sky-500"
      >

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Message AI Helpdesk"
          placeholder={
            disabled
              ? "Start a new chat to continue..."
              : "Describe your IT issue..."
          }
          rows={2}
          maxLength={3000}
          disabled={disabled || loading}
          className="max-h-28 min-w-0 flex-1
            resize-y bg-transparent py-1
            text-[13px] leading-relaxed
            text-zinc-800 outline-none
            placeholder:text-zinc-400"
        />

        <button
          type="submit"
          aria-label="Send message"
          disabled={
            disabled ||
            loading ||
            !value.trim()
          }
          className="flex h-9 w-9 shrink-0
            items-center justify-center rounded-md
            bg-[#0369A1] text-white
            hover:bg-[#075985]
            disabled:cursor-not-allowed
            disabled:opacity-40"
        >

          {loading ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Send size={16} />
          )}

        </button>

      </form>

      <p className="mt-2 text-center
        text-[10px] text-zinc-400">

        AI can make mistakes. Never share passwords
        or confidential information.

      </p>

    </div>
  );
};

export default ChatInput;
