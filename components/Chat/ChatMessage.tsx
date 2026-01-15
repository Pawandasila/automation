"use client";

interface MessageData {
  id: string;
  type: "user" | "assistant" | "error";
  content: string;
  data?: Record<string, unknown>[];
  count?: number;
  timestamp: Date;
}

interface ChatMessageProps {
  message: MessageData;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.type === "user";
  const isError = message.type === "error";

  return (
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      } mb-6 px-2 w-full`}
    >
      <div
        className={`relative max-w-[90%] md:max-w-[80%] rounded-2xl px-5 py-4 overflow-hidden transition-all duration-300 ${
          isUser
            ? "bg-emerald-600/95 text-white shadow-lg shadow-emerald-500/5"
            : isError
            ? "bg-zinc-900 border border-red-500/20 text-red-100"
            : "bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl"
        }`}
      >
        {!isUser && !isError && (
          <div className="absolute top-0 left-0 w-1 h-full bg-linear-to-b from-emerald-500/40 to-transparent" />
        )}

        <div className="flex items-center gap-2 mb-3">
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isUser ? "bg-white/40" : isError ? "bg-red-500" : "bg-emerald-500"
            }`}
          />
          <span
            className={`text-[10px] font-bold uppercase tracking-widest ${
              isUser
                ? "text-white/60"
                : isError
                ? "text-red-400"
                : "text-zinc-500"
            }`}
          >
            {isUser ? "Operator" : isError ? "System Error" : "Intelligence"}
          </span>
          <span
            className={`text-[10px] font-medium ${
              isUser ? "text-white/40" : "text-zinc-600"
            }`}
          >
            {message.timestamp.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="text-[15px] leading-relaxed font-normal">
          {message.content && (
            <p className={isUser ? "text-emerald-50" : "text-zinc-200"}>
              {message.content}
            </p>
          )}

          {message.data && message.data.length > 0 && (
            <div className="mt-4 space-y-3">
              {message.data.map((item, index) => {
                const name = (item.full_name ||
                  item.name ||
                  `Record ${index + 1}`) as string;
                return (
                  <div
                    key={index}
                    className="group relative bg-zinc-950/40 border border-zinc-800/50 rounded-xl p-3.5 hover:border-emerald-500/30 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="font-semibold text-zinc-100 text-[14px] truncate">
                        {String(name)}
                      </span>
                      {!!item.year && (
                        <span className="shrink-0 px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-[10px] font-bold">
                          {String(item.year)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                      {!!item.company_at_event && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold shrink-0">
                            Org
                          </span>
                          <span className="text-zinc-300 text-[12px] truncate">
                            {String(item.company_at_event)}
                          </span>
                        </div>
                      )}
                      {!!item.role_at_event && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold shrink-0">
                            Role
                          </span>
                          <span className="text-zinc-300 text-[12px] truncate">
                            {String(item.role_at_event)}
                          </span>
                        </div>
                      )}
                      {!!item.current_company && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-emerald-500/60 uppercase font-bold shrink-0">
                            Now
                          </span>
                          <span className="text-zinc-300 text-[12px] truncate">
                            {String(item.current_company)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {message.count !== undefined && (
            <div className="mt-4 inline-flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl shadow-inner shadow-emerald-500/5">
              <span className="text-3xl font-black text-emerald-400 tracking-tighter">
                {message.count}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500/80 leading-none">
                Matches
                <br />
                Identified
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type { MessageData };
