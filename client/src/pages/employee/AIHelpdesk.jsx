import { useState, useEffect, useRef, useCallback } from "react";

import { useNavigate } from "react-router-dom";

import {
  Bot,
  Wifi,
  Monitor,
  LockKeyhole,
  AppWindow,
  Ticket,
  CircleCheck,
  LoaderCircle,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import {
  createConversation,
  getConversations,
  getConversation,
  sendMessage,
  markConversationSolved,
} from "../../api/helpdeskApi";

import ChatMessage from "../../components/employee/helpdesk/ChatMessage";

import ChatInput from "../../components/employee/helpdesk/ChatInput";

import ChatHistory from "../../components/employee/helpdesk/ChatHistory";

import notify from "../../utils/notify";

const suggestions = [
  {
    title: "Internet not working",
    message: "My internet connection is not working.",
    icon: Wifi,
  },
  {
    title: "Computer running slow",
    message: "My computer is running very slowly.",
    icon: Monitor,
  },
  {
    title: "Unable to log in",
    message: "I am unable to log in to the company portal.",
    icon: LockKeyhole,
  },
  {
    title: "Application crashing",
    message: "An application on my computer keeps crashing.",
    icon: AppWindow,
  },
];

const AIHelpdesk = () => {
  const navigate = useNavigate();

  const bottomRef = useRef(null);
  const busyRef = useRef(false);

  const [conversations, setConversations] = useState([]);
  const [conversation, setConversation] = useState(null);

  const [input, setInput] = useState("");
  const [pendingMessage, setPendingMessage] = useState("");

  const [sending, setSending] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [solving, setSolving] = useState(false);

  const busy = sending || opening || solving;

  const messages = conversation?.messages || [];

  const solved = conversation?.status === "Solved";

  // Load previous conversations

  const loadHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);

      const response = await getConversations();

      setConversations(response.conversations || []);
    } catch (error) {
      notify.error(
        "History unavailable",
        error.response?.data?.message || "Unable to load conversations.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Scroll to the latest message

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [conversation, pendingMessage, sending]);

  // New chat

  const handleNewChat = () => {
    if (busyRef.current) return;

    setConversation(null);
    setInput("");
    setPendingMessage("");
  };

  // Open existing chat

  const handleOpenConversation = async (id) => {
    if (busyRef.current) return;

    busyRef.current = true;

    try {
      setOpening(true);

      const response = await getConversation(id);

      setConversation(response.conversation);
      setInput("");
      setPendingMessage("");
    } catch (error) {
      notify.error(
        "Unable to open chat",
        error.response?.data?.message || "Please try again.",
      );
    } finally {
      setOpening(false);
      busyRef.current = false;
    }
  };

  // Send AI message

  const handleSend = async (customMessage) => {
    const message =
      typeof customMessage === "string" ? customMessage.trim() : input.trim();

    if (!message || message.length > 3000 || busyRef.current || solved) {
      return;
    }

    busyRef.current = true;

    try {
      setSending(true);
      setPendingMessage(message);
      setInput("");

      let currentConversation = conversation;

      // Create conversation when sending first message

      if (!currentConversation) {
        const response = await createConversation();

        currentConversation = response.conversation;

        setConversation(currentConversation);
      }

      const response = await sendMessage(currentConversation._id, message);

      setConversation(response.conversation);
      setPendingMessage("");

      await loadHistory();
    } catch (error) {
      setInput(message);
      setPendingMessage("");

      notify.error(
        "AI Helpdesk unavailable",
        error.response?.data?.message ||
          "Unable to send message. Please try again.",
      );
    } finally {
      setSending(false);
      busyRef.current = false;
    }
  };

  // Mark conversation solved

  const handleSolved = async () => {
    if (!conversation || messages.length === 0 || solved || busyRef.current) {
      return;
    }

    if (!window.confirm("Has your IT issue been resolved?")) {
      return;
    }

    busyRef.current = true;

    try {
      setSolving(true);

      const response = await markConversationSolved(conversation._id);

      setConversation(response.conversation);

      notify.success(
        "Issue solved",
        "Your helpdesk conversation has been closed.",
      );

      await loadHistory();
    } catch (error) {
      notify.error(
        "Unable to update chat",
        error.response?.data?.message || "Please try again.",
      );
    } finally {
      setSolving(false);
      busyRef.current = false;
    }
  };

  // Transfer employee report to ticket creation

  const handleRaiseTicket = () => {
    if (busyRef.current) return;

    const employeeMessages = messages
      .filter((message) => message.role === "user")
      .map((message) => message.content);

    const originalIssue = employeeMessages[0] || "";

    const followUps = employeeMessages.slice(1).join("\n");

    const issueDetails = followUps
      ? `${originalIssue}\n\nAdditional details from helpdesk:\n${followUps}`
      : originalIssue;

    const draft = [
      issueDetails,
      input.trim() ? `Additional report:\n${input.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 3000);

    navigate("/employee/raise-ticket", {
      state: {
        originalIssue: draft,
        fromHelpdesk: true,
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Page heading */}

      <div>
        <h1
          className="text-[22px] font-semibold
          tracking-tight text-zinc-900"
        >
          AI Helpdesk
        </h1>

        <p className="mt-1 text-[13px] text-zinc-500">
          Get instant assistance with your IT issues.
        </p>
      </div>

      {/* Main workspace */}

      <div
        className="flex h-[min(700px,calc(100dvh-175px))]
        min-h-[420px] flex-col overflow-hidden rounded-lg
        border border-zinc-200 bg-white lg:flex-row"
      >
        {/* Conversation history */}

        <ChatHistory
          conversations={conversations}
          selectedId={conversation?._id}
          onSelect={handleOpenConversation}
          onNewChat={handleNewChat}
          loading={historyLoading}
          disabled={busy}
        />

        {/* Main conversation panel */}

        <div
          className="flex min-h-0 min-w-0 flex-1
          flex-col overflow-hidden"
        >
          {/* Chat header */}

          <header
            className="flex shrink-0 flex-wrap
            items-center justify-between gap-2
            border-b border-zinc-200 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0
                items-center justify-center rounded-md
                bg-sky-100 text-[#0369A1]"
              >
                <Bot size={21} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <h2
                  className="truncate text-[13px]
                  font-semibold text-zinc-900"
                >
                  IT Support Assistant
                </h2>

                <p
                  className="mt-0.5 text-[11px]
                  text-zinc-500"
                >
                  AI-powered troubleshooting
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRaiseTicket}
              disabled={busy}
              className="inline-flex h-8 items-center
                gap-1.5 rounded-md border
                border-sky-200 bg-sky-50 px-3
                text-[11px] font-medium text-[#0369A1]
                hover:bg-sky-100 disabled:opacity-50"
            >
              <Ticket size={14} />
              Raise Ticket
            </button>
          </header>

          {/* Scrollable conversation area */}

          <div
            className="min-h-0 flex-1 overflow-y-auto
            bg-[#F8F9FB] p-4 sm:p-5"
          >
            {opening ? (
              <div
                className="flex h-full items-center
                justify-center"
              >
                <LoaderCircle
                  size={23}
                  className="animate-spin text-[#0369A1]"
                />
              </div>
            ) : messages.length === 0 && !pendingMessage ? (
              /* Compact welcome screen */

              <div
                className="mx-auto flex min-h-full
                max-w-lg flex-col items-center
                justify-center py-6 text-center"
              >
                <div
                  className="flex h-14 w-14
                  items-center justify-center rounded-xl
                  bg-sky-100 text-[#0369A1]"
                >
                  <Bot size={30} strokeWidth={1.7} />
                </div>

                <h2
                  className="mt-4 text-[21px]
                  font-semibold tracking-tight
                  text-zinc-900"
                >
                  How can I help you?
                </h2>

                <p
                  className="mt-2 max-w-sm text-[13px]
                  leading-relaxed text-zinc-500"
                >
                  Describe your IT issue and get step-by-step troubleshooting
                  assistance.
                </p>

                {/* Suggested issues */}

                <div
                  className="mt-5 grid w-full
                  grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {suggestions.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.title}
                        type="button"
                        disabled={busy || solved}
                        onClick={() => handleSend(item.message)}
                        className="group flex items-center
                          gap-2.5 rounded-md border
                          border-zinc-200 bg-white p-3
                          text-left hover:border-sky-300
                          hover:bg-sky-50
                          disabled:opacity-50"
                      >
                        <Icon size={17} className="shrink-0 text-[#0369A1]" />

                        <span
                          className="flex-1 text-[12px]
                          font-medium text-zinc-700"
                        >
                          {item.title}
                        </span>

                        <ArrowUpRight
                          size={13}
                          className="text-zinc-400
                            group-hover:text-[#0369A1]"
                        />
                      </button>
                    );
                  })}
                </div>

                <div
                  className="mt-4 flex items-center
                  gap-1.5 text-[10px] text-zinc-400"
                >
                  <Sparkles size={12} />
                  Powered by Groq AI
                </div>
              </div>
            ) : (
              /* Active conversation */

              <div className="mx-auto max-w-4xl space-y-4">
                <ChatMessage
                  message={{
                    role: "assistant",
                    content:
                      "Hello! Tell me what IT problem you're facing, and I'll help you troubleshoot it.",
                  }}
                />

                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))}

                {/* Temporary user message */}

                {pendingMessage && (
                  <ChatMessage
                    message={{
                      role: "user",
                      content: pendingMessage,
                    }}
                  />
                )}

                {/* AI loading indicator */}

                {sending && pendingMessage && (
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-8 w-8
                      shrink-0 items-center justify-center
                      rounded-md bg-sky-100
                      text-[#0369A1]"
                    >
                      <Bot size={18} />
                    </div>

                    <div
                      className="flex items-center gap-1
                      rounded-lg border border-zinc-200
                      bg-white px-3.5 py-3"
                    >
                      {[0, 150, 300].map((delay) => (
                        <span
                          key={delay}
                          style={{
                            animationDelay: `${delay}ms`,
                          }}
                          className="h-1.5 w-1.5
                            animate-bounce rounded-full
                            bg-sky-500"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Solved conversation */}

                {solved && (
                  <div
                    className="flex items-center
                    justify-center gap-2 rounded-md
                    border border-green-200 bg-green-50
                    px-3 py-2.5 text-[12px]
                    text-green-700"
                  >
                    <CircleCheck size={17} />
                    This issue has been marked as solved.
                  </div>
                )}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Conversation actions */}

          {messages.length > 0 && !solved && (
            <div
              className="flex shrink-0 flex-wrap
              justify-end gap-2 border-t
              border-zinc-100 bg-white px-4 py-2.5"
            >
              <button
                type="button"
                onClick={handleSolved}
                disabled={busy}
                className="inline-flex h-8 items-center
                  gap-1.5 rounded-md border
                  border-green-200 bg-green-50 px-3
                  text-[11px] font-medium text-green-700
                  hover:bg-green-100 disabled:opacity-50"
              >
                {solving ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <CircleCheck size={14} />
                )}
                Issue Solved
              </button>

              <button
                type="button"
                onClick={handleRaiseTicket}
                disabled={busy}
                className="inline-flex h-8 items-center
                  gap-1.5 rounded-md bg-[#0369A1]
                  px-3 text-[11px] font-medium text-white
                  hover:bg-[#075985] disabled:opacity-50"
              >
                <Ticket size={14} />
                Still Need Help? Raise Ticket
              </button>
            </div>
          )}

          {/* Message composer */}

          <ChatInput
            value={input}
            onChange={setInput}
            onSend={handleSend}
            loading={sending}
            disabled={solved || opening || solving}
          />
        </div>
      </div>
    </div>
  );
};

export default AIHelpdesk;
