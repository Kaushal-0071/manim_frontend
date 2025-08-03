"use client"

import { useEffect, useRef, useState } from "react"
import { AlertCircle } from "lucide-react"

interface VideoPlayerProps {
  videoUrl: string
}

export default function VideoPlayer({ videoUrl }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (videoUrl) {
      setIsLoading(true)
      setError(null)
    } else {
      setIsLoading(false)
    }
  }, [videoUrl])

  const handleError = () => {
    setError("Failed to load video. Please try rendering again.")
    setIsLoading(false)
  }

  const handleLoad = () => {
    setIsLoading(false)
  }

  return (
    <div className="flex items-center justify-center h-full bg-slate-900 p-4">
      {!videoUrl ? (
        <div className="text-center text-slate-400">
          <p>No video rendered yet.</p>
          <p className="text-sm mt-2">Edit the code and click "Render Video" to see the animation.</p>
        </div>
      ) : error ? (
        <div className="text-center text-red-400 flex flex-col items-center gap-2">
          <AlertCircle className="h-8 w-8" />
          <p>{error}</p>
        </div>
      ) : (
        <div className="relative w-full h-full flex items-center justify-center">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 z-10">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
          )}
          <video
            ref={videoRef}
            src={videoUrl}
            className="max-w-full max-h-full"
            controls
            autoPlay
            onError={handleError}
            onLoadedData={handleLoad}
          />
        </div>
      )}
    </div>
  )
}
