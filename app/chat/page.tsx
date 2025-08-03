"use client"

import type React from "react"

import { useEffect, useState, useRef, use } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, RefreshCw, Send, Code, Video } from "lucide-react"
import { useRouter } from "next/navigation"
import CodeEditor from "@/components/code-editor"
import VideoPlayer from "@/components/video-player"
import ChatMessage from "@/components/chat-message"

type Message = {
  role: "system" | "user" | "assistant"
  content: string
}

type GenerationResult = {
  code: string
  steps: string
  error?: string
}

export default function ChatPage() {
  const router = useRouter()
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [code, setCode] = useState("")
  const [videoUrl, setVideoUrl] = useState("")
  const [activeTab, setActiveTab] = useState("code")
  const [isRendering, setIsRendering] = useState(false)
  const [error, setError] = useState("")
  const[needToRender, setNeedToRender] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
useEffect(() => {setVideoUrl("")}, [])
  useEffect(() => {
    // Get the prompt from localStorage
    const savedPrompt = localStorage.getItem("manimPrompt")
    if (!savedPrompt) {
      router.push("/")
      return
    }


    // Initialize with system message
    setMessages([
      { role: "system", content: "Welcome to Manim Animation Generator!" },
      { role: "user", content: savedPrompt },
    ])

    // Generate initial animation
    generateAnimation(savedPrompt)
   
  }, [router])
 
  useEffect(() => {
    // Scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const generateAnimation = async (inputPrompt: string) => {
    setIsLoading(true)
    setError("")
    setNeedToRender(false)
    try {
      const response = await fetch("http://localhost:4000/generate-animation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: inputPrompt }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate animation")
      }

      const data: GenerationResult = await response.json()

      setCode(data.code)
      setMessages((prev) => [...prev, { role: "assistant", content: data.steps }])

      // Clear any previous video
     setVideoUrl("")
     setNeedToRender(true)
      
    } catch (err: any) {
      setError(err.message || "An error occurred")
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err.message || "An error occurred"}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const regenerateAnimation = async () => {
    if (messages.length < 2) return

    const userPrompt = messages[1].content // Get the original user prompt
    setIsLoading(true)
    setError("")
    setNeedToRender(false)
    try {
      const response = await fetch("http://localhost:4000/regenerate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          input: userPrompt,
          code: code,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to regenerate animation")
      }

      const data: GenerationResult = await response.json()

      setCode(data.code)
      setMessages((prev) => [...prev, { role: "assistant", content: data.steps }])

      // Clear any previous video
    setVideoUrl("")
    setNeedToRender(true)

    } catch (err: any) {
      setError(err.message || "An error occurred")
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err.message || "An error occurred"}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const resolveError = async () => {
    if (!error) return

    setIsLoading(true)
    setNeedToRender(false)
    try {
      const response = await fetch("http://localhost:4000/resolve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          error: error,
          code: code,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to resolve error")
      }

      const data: GenerationResult = await response.json()

      setCode(data.code)
      setMessages((prev) => [...prev, { role: "assistant", content: data.steps }])

      // Clear error and video
      setError("")
      setVideoUrl("")
    
    } catch (err: any) {
      setError(err.message || "An error occurred")
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err.message || "An error occurred"}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const renderVideo = async () => {
    setIsRendering(true)
    setError("")

    try {
      const response = await fetch("http://localhost:4000/render", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to render video")
      }

      // Set video URL with timestamp to prevent caching
      setVideoUrl(`http://localhost:4000/sendvid?t=${Date.now()}`)
      setActiveTab("video")

      setMessages((prev) => [...prev, { role: "assistant", content: "Video rendered successfully!" }])
    } catch (err: any) {
      setError(err.message || "An error occurred during rendering")
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Rendering Error: ${err.message || "An error occurred"}` },
      ])
    } finally {
      setIsRendering(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || isLoading) return

    const newMessage = { role: "user" as const, content: prompt }
    setMessages((prev) => [...prev, newMessage])
    setPrompt("")

    // Use the new message to regenerate
    generateAnimation(prompt)
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Left side - Chat */}
      <div className="w-full md:w-1/2 flex flex-col border-r border-slate-200 h-full">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <ChatMessage key={index} message={message} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="p-4 bg-red-50 border-t border-red-200">
            <div className="flex items-center justify-between">
              <p className="text-red-700 text-sm">{error}</p>
              <Button variant="outline" size="sm" onClick={resolveError} disabled={isLoading}>
                Fix Error
              </Button>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-slate-200">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Textarea
              placeholder="Ask a question or provide feedback..."
              className="min-h-[60px] resize-none"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
            />
            <div className="flex flex-col gap-2">
              <Button type="submit" size="icon" disabled={isLoading || !prompt.trim()}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
              <Button type="button" size="icon" variant="outline" onClick={regenerateAnimation} disabled={isLoading}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Right side - Code/Video */}
      <div className="hidden md:flex md:w-1/2 flex-col h-full">
        <div className="p-4 border-b border-slate-200">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="code" className="flex items-center gap-2">
                <Code className="h-4 w-4" /> Code
              </TabsTrigger>
              <TabsTrigger value="video" className="flex items-center gap-2">
                <Video className="h-4 w-4" /> Video
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-hidden">
          <TabsContent value="code" className="h-full">
            <CodeEditor code={code} onChange={setCode} onRender={renderVideo} isRendering={isRendering} />
          </TabsContent>
          <TabsContent value="video" className="h-full">
            <VideoPlayer videoUrl={videoUrl} />
          </TabsContent>
        </div>
      </div>
    </div>
  )
}
