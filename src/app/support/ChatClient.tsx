"use client";

import { useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";

type Message = {
  id: string;
  sender: "student" | "staff";
  body: string;
  createdAt: string;
};

/**
 * Live chat shell: new messages poll in every 4s (no refresh), and each side
 * sees the other's typing indicator. The reply form is optimistic — your
 * message appears instantly and persists via the same Server Action.
 */
export function ChatClient({
  threadId,
  initialMessages,
  replyAction,
  meIsStaff,
}: {
  threadId: string;
  initialMessages: Message[];
  replyAction: (formData: FormData) => void | Promise<void>;
  meIsStaff: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [otherTyping, setOtherTyping] = useState(false);
  const countRef = useRef(initialMessages.length);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const typingSentAt = useRef(0);

  const refresh = async () => {
    try {
      const res = await fetch(`/api/support/thread/${threadId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages: Message[];
        otherTyping: boolean;
      };
      setOtherTyping(data.otherTyping);
      setMessages((prev) => {
        const known = new Set(prev.map((m) => m.id));
        const fresh = data.messages.filter((m) => !known.has(m.id));
        if (fresh.length) countRef.current = data.messages.length;
        return fresh.length ? [...prev, ...fresh] : prev;
      });
    } catch {
      // tab asleep / offline — next tick retries
    }
  };

  useEffect(() => {
    const timer = setInterval(refresh, 4000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  // keep the newest message in view
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, otherTyping]);

  // signal my typing (throttled — the flag lives ~6s server-side)
  const onType = () => {
    const now = Date.now();
    if (now - typingSentAt.current < 3000) return;
    typingSentAt.current = now;
    fetch(`/api/support/thread/${threadId}/typing`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  };

  // optimistic send: show it now, persist via the Server Action, then confirm
  const onSend = async (formData: FormData) => {
    const body = String(formData.get("body") ?? "").trim();
    if (!body) return;

    setMessages((prev) => [
      ...prev,
      { id: `tmp-${Date.now()}`, sender: meIsStaff ? "staff" : "student", body, createdAt: new Date().toISOString() },
    ]);

    try {
      await replyAction(formData);
    } finally {
      // reconcile: the temp row gets replaced by the real one from the server
      await refresh();
      setTimeout(refresh, 1200);
    }
  };

  const otherLabel = meIsStaff ? "الطالب بيكتب…" : "المستر بيكتب…";

  return (
    <div>
      <div ref={scrollerRef} className="mt-4 flex max-h-[50vh] flex-col gap-3 overflow-y-auto pl-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              (m.sender === "student") !== meIsStaff
                ? "self-end rounded-br-sm bg-primary text-primary-foreground"
                : "self-start rounded-bl-sm bg-border"
            }`}
          >
            {m.body}
          </div>
        ))}
        {otherTyping && (
          <div className="flex items-center gap-2 self-start rounded-2xl bg-border px-4 py-2.5 text-sm text-muted">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:300ms]" />
            </span>
            {otherLabel}
          </div>
        )}
      </div>

      <form action={onSend} className="mt-4 flex gap-2">
        <input type="hidden" name="threadId" value={threadId} />
        <input
          name="body"
          required
          maxLength={1000}
          onChange={onType}
          placeholder="اكتب رسالتك…"
          className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
        />
        <SubmitButton>إرسال</SubmitButton>
      </form>
    </div>
  );
}
