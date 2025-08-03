import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type Message = {
  role: "system" | "user" | "assistant"
  content: string
}

interface ChatMessageProps {
  message: Message
}

export default function ChatMessage({ message }: ChatMessageProps) {
  return (
    <div
      className={cn(
        "flex gap-3 p-4 rounded-lg",
        message.role === "user"
          ? "bg-slate-100"
          : message.role === "system"
            ? "bg-slate-200"
            : "bg-white border border-slate-200",
      )}
    >
      <Avatar className="h-8 w-8">
        <AvatarFallback>{message.role === "user" ? "U" : message.role === "system" ? "S" : "A"}</AvatarFallback>
        {message.role === "assistant" && <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Assistant" />}
      </Avatar>
      <div className="flex-1">
        <div className="font-medium mb-1">
          {message.role === "user" ? "You" : message.role === "system" ? "System" : "Assistant"}
        </div>
        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
      </div>
    </div>
  )
}
