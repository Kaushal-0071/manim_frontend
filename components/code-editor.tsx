"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Play } from "lucide-react"

interface CodeEditorProps {
  code: string
  onChange: (code: string) => void
  onRender: () => void
  isRendering: boolean
}

export default function CodeEditor({ code, onChange, onRender, isRendering }: CodeEditorProps) {
  const [localCode, setLocalCode] = useState(code)

  useEffect(() => {
    setLocalCode(code)
  }, [code])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalCode(e.target.value)
  }

  const handleBlur = () => {
    onChange(localCode)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <textarea
          className="w-full h-full p-4 font-mono text-sm bg-slate-900 text-slate-50 resize-none outline-none"
          value={localCode}
          onChange={handleChange}
          onBlur={handleBlur}
          spellCheck={false}
        />
      </div>
      <div className="p-4 border-t border-slate-700 bg-slate-800 flex justify-end">
        <Button onClick={onRender} disabled={isRendering || !localCode.trim()} className="flex items-center gap-2">
          {isRendering ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Rendering...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Render Video
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
