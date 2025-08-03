"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"

export default function Home() {
  const [prompt, setPrompt] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setIsLoading(true)

    try {
      // Store the prompt in localStorage to access it on the chat page
      localStorage.setItem("manimPrompt", prompt)
      router.push("/chat")
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24 bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="w-full max-w-3xl space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900">Manim Animation Generator</h1>
          <p className="text-lg md:text-xl text-slate-600">
            Generate beautiful mathematical animations with natural language
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Describe the mathematical animation you want to create..."
            className="min-h-[200px] text-lg p-4 border-slate-300 focus:border-slate-500"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            required
          />
          <Button type="submit" className="w-full py-6 text-lg" disabled={isLoading}>
            {isLoading ? (
              "Processing..."
            ) : (
              <span className="flex items-center justify-center gap-2">
                Generate Animation <ArrowRight className="h-5 w-5" />
              </span>
            )}
          </Button>
        </form>

        <div className="text-center text-sm text-slate-500 mt-8">
          <p>Powered by Manim and Gemini AI</p>
        </div>
      </div>
    </main>
  )
}
