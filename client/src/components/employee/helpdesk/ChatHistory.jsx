
import {
  Plus,
  MessageSquare,
  CircleCheck,
  History,
  LoaderCircle
} from "lucide-react";

const ChatHistory = ({
  conversations,
  selectedId,
  onSelect,
  onNewChat,
  loading,
  disabled
}) => {

  return (
    <aside className="flex max-h-44 flex-col
      overflow-hidden border-b border-zinc-200
      bg-[#FAFAFA] lg:max-h-none lg:w-[210px]
      lg:shrink-0 lg:border-b-0 lg:border-r">

      <div className="space-y-4 p-3">

        <button
          type="button"
          onClick={onNewChat}
          disabled={disabled}
          className="flex h-9 w-full items-center
            justify-center gap-2 rounded-md
            bg-[#0369A1] px-3 text-[12px]
            font-medium text-white
            hover:bg-[#075985]
            disabled:opacity-50"
        >

          <Plus size={16} />

          New Chat

        </button>

        <div className="flex items-center gap-1.5
          px-1 text-[10px] font-semibold uppercase
          tracking-wide text-zinc-500">

          <History size={13} />

          Recent Conversations

        </div>

      </div>

      <div className="min-h-0 flex-1 space-y-1
        overflow-y-auto px-2 pb-3">

        {loading ? (

          <div className="flex justify-center py-6">
            <LoaderCircle
              size={18}
              className="animate-spin text-sky-600"
            />
          </div>

        ) : conversations.length === 0 ? (

          <p className="px-2 py-3 text-[11px]
            leading-relaxed text-zinc-400">

            Your conversations will appear here.

          </p>

        ) : (

          conversations.map((conversation) => (

            <button
              key={conversation._id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(conversation._id)}
              className={`flex w-full items-center gap-2
                rounded-md px-2.5 py-2.5 text-left
                transition-colors disabled:opacity-60
                ${selectedId === conversation._id
                  ? "bg-sky-100 text-sky-700"
                  : "text-zinc-600 hover:bg-zinc-100"
                }`}
            >

              {conversation.status === "Solved" ? (
                <CircleCheck
                  size={15}
                  className="shrink-0 text-green-600"
                />
              ) : (
                <MessageSquare
                  size={15}
                  className="shrink-0"
                />
              )}

              <div className="min-w-0 flex-1">

                <p className="truncate text-[12px]
                  font-medium">

                  {conversation.title}

                </p>

                <p className="mt-0.5 text-[10px]
                  text-zinc-400">

                  {new Date(
                    conversation.updatedAt
                  ).toLocaleDateString("en-IN")}

                </p>

              </div>

            </button>

          ))

        )}

      </div>

    </aside>
  );
};

export default ChatHistory;
