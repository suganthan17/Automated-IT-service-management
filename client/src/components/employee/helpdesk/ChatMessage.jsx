
import { Bot, UserRound } from "lucide-react";

const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start gap-2.5
      ${isUser ? "justify-end" : "justify-start"}`}>

      {!isUser && (
        <div className="flex h-8 w-8 shrink-0
          items-center justify-center rounded-md
          bg-sky-100 text-[#0369A1]">

          <Bot size={18} strokeWidth={1.8} />

        </div>
      )}

      <div className={`max-w-[85%] whitespace-pre-wrap
        break-words rounded-lg px-3.5 py-2.5
        text-[13px] leading-[1.65]
        ${isUser
          ? "rounded-tr-sm bg-[#0369A1] text-white"
          : "rounded-tl-sm border border-zinc-200 bg-white text-zinc-700"
        }`}>

        {message.content}

      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0
          items-center justify-center rounded-md
          bg-sky-50 text-[#0369A1]">

          <UserRound size={17} strokeWidth={1.8} />

        </div>
      )}

    </div>
  );
};

export default ChatMessage;
