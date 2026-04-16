"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Play, Pause } from "lucide-react"

declare global {
  interface Window {
    YT: typeof YT
    onYouTubeIframeAPIReady: () => void
  }
}

const YOUTUBE_VIDEO_ID = "ZWNlAOrcqoY"

export function VideoSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const playerContainerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [isReady, setIsReady] = useState(false)

  // Carregar YouTube API
  useEffect(() => {
    if (window.YT) {
      setIsReady(true)
      return
    }

    const tag = document.createElement("script")
    tag.src = "https://www.youtube.com/iframe_api"
    const firstScriptTag = document.getElementsByTagName("script")[0]
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)

    window.onYouTubeIframeAPIReady = () => {
      setIsReady(true)
    }
  }, [])

  // Inicializar player quando API estiver pronta
  useEffect(() => {
    if (!isReady || !playerContainerRef.current || playerRef.current) return

    playerRef.current = new window.YT.Player(playerContainerRef.current, {
      videoId: YOUTUBE_VIDEO_ID,
      playerVars: {
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        iv_load_policy: 3,
        playsinline: 1,
        cc_load_policy: 0,
        origin: typeof window !== "undefined" ? window.location.origin : "",
      },
      events: {
        onStateChange: (event: YT.OnStateChangeEvent) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true)
          } else if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            setIsPlaying(false)
          }
        },
      },
    })
  }, [isReady])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.2 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const togglePlayPause = useCallback(() => {
    if (!playerRef.current) return
    
    if (isPlaying) {
      playerRef.current.pauseVideo()
    } else {
      playerRef.current.playVideo()
    }
  }, [isPlaying])

  const handleVideoClick = () => {
    togglePlayPause()
    setShowControls(true)
  }

  useEffect(() => {
    let timeout: NodeJS.Timeout
    if (isPlaying) {
      timeout = setTimeout(() => {
        setShowControls(false)
      }, 2500)
    }
    return () => clearTimeout(timeout)
  }, [isPlaying, showControls])

  return (
    <section ref={sectionRef} className="px-4 pb-6">
      {/* Title */}
      <h1 
        className={`text-center text-xl font-bold text-[#1a1a2e] transition-all duration-700 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        Veja como fica o jogo{" "}
        <span className="text-[#3b82f6] relative">
          apos a atualizacao
          <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#3b82f6] animate-pulse"></span>
        </span>
      </h1>
      
      {/* Subtitle */}
      <p 
        className={`mt-2 text-center text-sm text-muted-foreground transition-all duration-700 delay-100 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        Assista ao video abaixo e veja a qualidade da nossa atualizacao
      </p>
      
      {/* Video Container */}
      <div 
        className={`mt-4 overflow-hidden rounded-xl shadow-lg transition-all duration-700 delay-200 ${
          isVisible ? "translate-y-0 opacity-100 scale-100" : "translate-y-8 opacity-0 scale-95"
        } hover:shadow-2xl hover:shadow-blue-500/20`}
      >
        <div 
          className="relative aspect-video w-full overflow-hidden bg-black cursor-pointer select-none"
          onClick={handleVideoClick}
          onMouseMove={() => setShowControls(true)}
        >
          {/* YouTube Player Container - escalonado para esconder watermark */}
          <div 
            ref={playerContainerRef}
            className="absolute inset-[-80px] w-[calc(100%+160px)] h-[calc(100%+160px)] pointer-events-none scale-110"
            style={{ 
              clipPath: "inset(80px)",
            }}
          />
          
          {/* Overlay para bloquear interacoes e esconder elementos do YouTube */}
          <div 
            className="absolute inset-0 z-10" 
            onContextMenu={(e) => e.preventDefault()}
          />
          
          {/* Barra inferior para esconder logo do YouTube */}
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
          
          {/* Botao de Play/Pause centralizado */}
          <div 
            className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ${
              showControls || !isPlaying ? "opacity-100" : "opacity-0"
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                togglePlayPause()
              }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:scale-110 hover:bg-black/80"
              aria-label={isPlaying ? "Pausar video" : "Reproduzir video"}
            >
              {isPlaying ? (
                <Pause className="h-8 w-8" fill="white" />
              ) : (
                <Play className="h-8 w-8 ml-1" fill="white" />
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Video Caption */}
      <p 
        className={`mt-3 text-center text-xs text-muted-foreground transition-all duration-700 delay-300 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        Video demonstrando todos os recursos da atualizacao e melhorias visuais do jogo
      </p>
    </section>
  )
}
