
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
    MessageCircle,
    X,
    Sparkles,
    Send,
    RotateCcw,
    Droplet,
    LoaderCircle,
    User,
} from "lucide-react";
import ChatMarkdown from "./ChatMarkdown";

type ChatMessage = {
    id: number;
    role: "user" | "assistant";
    content: string;
    isError?: boolean;
};

type ChatbotContextValue = {
    openChat: () => void;
};

const ChatbotContext = createContext<ChatbotContextValue | null>(null);

const WELCOME_MESSAGE: ChatMessage = {
    id: 1,
    role: "assistant",
    content:
        "Hi! I'm your RedHope Donation Helper. I can help with blood donation eligibility, preparation, the donation process, and aftercare. What would you like to know?",
};

const TOPIC_QUESTIONS: Record<string, string[]> = {
    Eligibility: [
        "Who can donate blood?",
        "Can someone with a health condition donate?",
        "How often can I donate blood?",
    ],
    "Before you donate": [
        "What should I eat before donating?",
        "How should I prepare for donation?",
        "What should I bring with me?",
    ],
    "During donation": [
        "What happens during blood donation?",
        "Does donating blood hurt?",
        "How long does the process take?",
    ],
    Aftercare: [
        "What should I do after donating?",
        "Can I exercise after donating blood?",
        "What if I feel dizzy after donation?",
    ],
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";

export function useChatbot() {
    const context = useContext(ChatbotContext);

    if (!context) {
        throw new Error(
            "useChatbot must be used inside ChatbotProvider."
        );
    }

    return context;
}

export default function ChatbotProvider({
    children,
}: {
    children: ReactNode;
}) {
    const pathname = usePathname();

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        WELCOME_MESSAGE,
    ]);
    const [draft, setDraft] = useState("");
    const [pending, setPending] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState("");
    const [showHint, setShowHint] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    const endRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const launcherRef = useRef<HTMLButtonElement>(null);
    const nextId = useRef(2);

    const isAuthPage =
        pathname === "/login" || pathname === "/register";

    const isDashboard = pathname.startsWith("/dashboard");

    const openChat = useCallback(() => {
        setIsOpen(true);
        setShowHint(false);

        if (typeof window !== "undefined") {
            window.sessionStorage.setItem(
                "redhope-chat-hint-seen",
                "true"
            );
        }
    }, []);

    const closeChat = useCallback(() => {
        setIsOpen(false);
        window.setTimeout(() => {
            launcherRef.current?.focus();
        }, 0);
    }, []);

    useEffect(() => {
        if (isAuthPage && isOpen) {
            setIsOpen(false);
        }
    }, [isAuthPage, isOpen]);

    // Show the launcher label only on the first visit in this session.
    useEffect(() => {
        if (window.sessionStorage.getItem("redhope-chat-hint-seen")) {
            return;
        }

        setShowHint(true);

        const timer = window.setTimeout(() => {
            setShowHint(false);
            window.sessionStorage.setItem(
                "redhope-chat-hint-seen",
                "true"
            );
        }, 6000);

        return () => window.clearTimeout(timer);
    }, []);

    // Hide the chatbot when another modal/dialog is open.
    useEffect(() => {
        const checkForModal = () => {
            const hasModal = document.querySelector(
                '[role="dialog"][aria-modal="true"]:not([data-chatbot-panel]), [data-modal-open="true"]'
            );

            setModalOpen(Boolean(hasModal));
        };

        const observer = new MutationObserver(checkForModal);

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["aria-modal", "data-modal-open"],
        });

        checkForModal();

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (modalOpen && isOpen) {
            setIsOpen(false);
        }
    }, [modalOpen, isOpen]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        endRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages, pending, selectedTopic, isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                closeChat();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, closeChat]);

    async function sendMessage(
        value: string,
        isRetry = false
    ) {
        const content = value.trim();

        if (!content || pending) return;

        const lastUserMessage = isRetry
            ? [...messages]
                .reverse()
                .find((item) => item.role === "user")
            : null;

        const history = messages
            .filter((item) => {
                if (item.isError) return false;

                if (
                    isRetry &&
                    lastUserMessage &&
                    item.id === lastUserMessage.id
                ) {
                    return false;
                }

                return true;
            })
            .slice(-8)
            .map((item) => ({
                role: item.role,
                content: item.content,
            }));

        if (isRetry) {
            setMessages((current) =>
                current.filter((item) => !item.isError)
            );
        } else {
            setMessages((current) => [
                ...current,
                {
                    id: nextId.current++,
                    role: "user",
                    content,
                },
            ]);
        }

        setDraft("");
        setSelectedTopic("");
        setPending(true);

        try {
            const response = await fetch(`${API_URL}/chats/general`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    message: content,
                    history,
                }),
            });

            const result = await response.json().catch(() => null);

            if (
                !response.ok ||
                !result?.success ||
                typeof result?.data?.reply !== "string"
            ) {
                throw new Error(
                    result?.message ||
                    "I couldn't get an answer just now."
                );
            }

            setMessages((current) => [
                ...current,
                {
                    id: nextId.current++,
                    role: "assistant",
                    content: result.data.reply,
                },
            ]);
        } catch {
            setMessages((current) => [
                ...current,
                {
                    id: nextId.current++,
                    role: "assistant",
                    content:
                        "I couldn't get an answer just now. Please check your connection and try again.",
                    isError: true,
                },
            ]);
        } finally {
            setPending(false);
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void sendMessage(draft);
    }

    function handleInputKeyDown(
        event: KeyboardEvent<HTMLTextAreaElement>
    ) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void sendMessage(draft);
        }
    }

    function handleNewChat() {
        if (pending) return;

        setMessages([WELCOME_MESSAGE]);
        setDraft("");
        setSelectedTopic("");
        nextId.current = 2;
    }

    function handleRetry() {
        const lastUserMessage = [...messages]
            .reverse()
            .find((item) => item.role === "user");

        if (lastUserMessage) {
            void sendMessage(lastUserMessage.content, true);
        }
    }

    const showLauncher =
        !isAuthPage &&
        !isDashboard &&
        !isOpen &&
        !modalOpen;

    const showPanel =
        isOpen &&
        !isAuthPage &&
        !modalOpen;

    const launcherPosition = pathname.startsWith(
        "/donation-requests/"
    )
        ? "bottom-24 sm:bottom-5"
        : "bottom-5";

    return (
        <ChatbotContext.Provider value={{ openChat }}>
            {children}

            {showLauncher && (
                <div
                    className={`fixed right-5 z-[60] flex items-center gap-3 ${launcherPosition}`}
                >
                    {showHint && (
                        <span className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#292524] shadow-lg">
                            Ask about donating
                        </span>
                    )}

                    <button
                        ref={launcherRef}
                        type="button"
                        onClick={openChat}
                        aria-label="Open donation helper"
                        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#292524] text-[#F4C6CB] shadow-xl transition hover:-translate-y-1 hover:bg-[#403A38] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B42332]"
                    >
                        <MessageCircle size={25} />
                    </button>
                </div>
            )}

            {showPanel && (
                <section
                    role="dialog"
                    aria-label="RedHope Donation Helper"
                    data-chatbot-panel
                    className="fixed bottom-5 right-5 z-[70] flex h-[560px] max-h-[calc(100dvh-40px)] w-[380px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-[#F8F7F4] shadow-2xl max-sm:inset-0 max-sm:h-[100dvh] max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none"
                >
                    {/* Header */}
                    <header className="flex shrink-0 items-center justify-between bg-[#292524] px-4 py-4 text-white">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                                <Droplet size={22} />
                            </div>

                            <div className="min-w-0">
                                <h2 className="truncate text-base font-bold">
                                    Donation helper
                                </h2>
                                <p className="truncate text-xs text-white/65">
                                    Answers to basic blood donation questions
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={handleNewChat}
                                disabled={pending}
                                title="New chat"
                                aria-label="New chat"
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                            >
                                <RotateCcw size={17} />
                            </button>

                            <button
                                type="button"
                                onClick={closeChat}
                                title="Close"
                                aria-label="Close donation helper"
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
                            >
                                <X size={21} />
                            </button>
                        </div>
                    </header>

                    {/* Disclaimer */}
                    <div className="flex shrink-0 gap-2 border-b border-[#E7E3DC] bg-[#FCEDEF] px-4 py-3 text-xs leading-5 text-[#71313A]">
                        <Sparkles
                            size={15}
                            className="mt-0.5 shrink-0"
                        />
                        <p>
                            General information only, not medical advice.
                            For your own health, talk to a healthcare
                            professional.
                        </p>
                    </div>

                    {/* Conversation */}
                    <div
                        className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
                        aria-live="polite"
                        aria-relevant="additions"
                    >
                        {messages.map((message) => {
                            const isUser = message.role === "user";

                            return (
                                <div
                                    key={message.id}
                                    className={`flex gap-2.5 ${isUser
                                            ? "flex-row-reverse"
                                            : "flex-row"
                                        }`}
                                >
                                    <span
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isUser
                                                ? "bg-[#292524] text-white"
                                                : "bg-[#FCEDEF] text-[#B42332]"
                                            }`}
                                    >
                                        {isUser ? (
                                            <User size={16} />
                                        ) : (
                                            <Droplet size={17} />
                                        )}
                                    </span>

                                    <div
                                        className={`max-w-[85%] rounded-2xl px-3.5 py-3 ${isUser
                                                ? "rounded-tr-sm bg-[#292524] text-white"
                                                : message.isError
                                                    ? "rounded-tl-sm border border-[#F4C6CB] bg-[#FFF4F4] text-[#8A202B]"
                                                    : "rounded-tl-sm border border-[#E7E3DC] bg-white text-[#292524]"
                                            }`}
                                    >
                                        {isUser ? (
                                            <p className="whitespace-pre-wrap text-sm leading-6">
                                                {message.content}
                                            </p>
                                        ) : (
                                            <ChatMarkdown
                                                content={message.content}
                                            />
                                        )}

                                        {message.isError && (
                                            <button
                                                type="button"
                                                onClick={handleRetry}
                                                disabled={pending}
                                                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#B42332] underline underline-offset-2"
                                            >
                                                <RotateCcw size={13} />
                                                Try again
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Topic chips */}
                        {messages.length === 1 && !pending && (
                            <div className="space-y-3 pl-10">
                                <p className="text-xs font-semibold text-[#727880]">
                                    Choose a topic
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {Object.keys(TOPIC_QUESTIONS).map(
                                        (topic) => (
                                            <button
                                                key={topic}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedTopic(
                                                        selectedTopic === topic
                                                            ? ""
                                                            : topic
                                                    )
                                                }
                                                className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${selectedTopic === topic
                                                        ? "border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                                        : "border-[#E7E3DC] bg-white text-[#292524] hover:border-[#F4C6CB]"
                                                    }`}
                                            >
                                                {topic}
                                            </button>
                                        )
                                    )}
                                </div>

                                {selectedTopic && (
                                    <div className="space-y-2">
                                        <p className="text-xs text-[#727880]">
                                            Suggested questions
                                        </p>

                                        {TOPIC_QUESTIONS[
                                            selectedTopic
                                        ].map((question) => (
                                            <button
                                                key={question}
                                                type="button"
                                                onClick={() =>
                                                    void sendMessage(question)
                                                }
                                                className="block w-full rounded-xl border border-[#E7E3DC] bg-white px-3 py-2.5 text-left text-xs leading-5 text-[#292524] transition hover:border-[#F4C6CB] hover:bg-[#FCEDEF]"
                                            >
                                                {question}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Typing indicator */}
                        {pending && (
                            <div className="flex gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                                    <Droplet size={17} />
                                </span>

                                <div
                                    role="status"
                                    className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-[#E7E3DC] bg-white px-4 py-3"
                                >
                                    <span className="sr-only">
                                        Donation Helper is typing
                                    </span>

                                    {[0, 1, 2].map((item) => (
                                        <span
                                            key={item}
                                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B42332]/50"
                                            style={{
                                                animationDelay: `${item * 150}ms`,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        <div ref={endRef} />
                    </div>

                    {/* Input */}
                    <form
                        onSubmit={handleSubmit}
                        className="shrink-0 border-t border-[#E7E3DC] bg-white p-3"
                    >
                        <div className="flex items-end gap-2">
                            <label
                                htmlFor="redhope-chat-input"
                                className="sr-only"
                            >
                                Ask a question
                            </label>

                            <textarea
                                ref={inputRef}
                                id="redhope-chat-input"
                                value={draft}
                                onChange={(event) =>
                                    setDraft(
                                        event.target.value.slice(0, 300)
                                    )
                                }
                                onKeyDown={handleInputKeyDown}
                                placeholder="Ask a question..."
                                rows={Math.min(
                                    3,
                                    Math.max(1, draft.split("\n").length)
                                )}
                                maxLength={300}
                                disabled={pending}
                                className="max-h-24 min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-[#E7E3DC] bg-[#F8F7F4] px-3 py-3 text-base text-[#292524] outline-none placeholder:text-[#9A9690] focus:border-[#B42332] disabled:opacity-60"
                            />

                            <button
                                type="submit"
                                disabled={!draft.trim() || pending}
                                aria-label="Send message"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B42332] text-white transition hover:bg-[#961C29] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {pending ? (
                                    <LoaderCircle
                                        size={19}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Send size={18} />
                                )}
                            </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between px-1">
                            <p className="text-[11px] text-[#9A9690]">
                                Enter to send · Shift + Enter for a new line
                            </p>
                            <p className="text-[11px] text-[#9A9690]">
                                {draft.length}/300
                            </p>
                        </div>
                    </form>
                </section>
            )}
        </ChatbotContext.Provider>
    );
}
