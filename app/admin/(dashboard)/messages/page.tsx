import MessageList from "@/components/admin/MessageList";
import { getSiteData } from "@/lib/store";

export const metadata = { title: "Messages — Admin" };

export default function AdminMessagesPage() {
  const { messages } = getSiteData();
  const unread = messages.filter((m) => !m.read).length;

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.24em] text-rose uppercase">
        Inbox
      </p>
      <h1 className="display mt-2 text-3xl text-cream">Messages</h1>
      <p className="mt-2 text-sm text-muted">
        {messages.length} total · {unread} unread
      </p>

      <MessageList messages={messages} />
    </div>
  );
}
