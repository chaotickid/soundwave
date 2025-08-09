"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, Shuffle, Repeat, Upload, Music, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Card } from "@/components/ui/card"

interface Track {
  id: string
  name: string
  file: File
  url: string
  duration: number
}

export default function MusicPlayer() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState([75])
  const [isShuffled, setIsShuffled] = useState(false)
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("none")

  const audioRef = useRef<HTMLAudioElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => {
      if (audio.currentTime !== currentTime) {
        setCurrentTime(audio.currentTime)
      }
    }

    const updateDuration = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration)
      }
    }

    const handleEnded = () => {
      setIsPlaying(false)
      if (repeatMode === "one") {
        audio.currentTime = 0
        audio.play()
        setIsPlaying(true)
      } else {
        handleNext()
      }
    }

    const handleLoadStart = () => {
      setCurrentTime(0)
      setDuration(0)
    }

    audio.addEventListener("timeupdate", updateTime)
    audio.addEventListener("loadedmetadata", updateDuration)
    audio.addEventListener("durationchange", updateDuration)
    audio.addEventListener("ended", handleEnded)
    audio.addEventListener("loadstart", handleLoadStart)

    return () => {
      audio.removeEventListener("timeupdate", updateTime)
      audio.removeEventListener("loadedmetadata", updateDuration)
      audio.removeEventListener("durationchange", updateDuration)
      audio.removeEventListener("ended", handleEnded)
      audio.removeEventListener("loadstart", handleLoadStart)
    }
  }, [currentTrack, repeatMode, currentTime])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume[0] / 100
    }
  }, [volume])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    const newTracks: Track[] = []

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("audio/")) {
        const track: Track = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name.replace(/\.[^/.]+$/, ""),
          file,
          url: URL.createObjectURL(file),
          duration: 0,
        }
        newTracks.push(track)
      }
    })

    setTracks((prev) => [...prev, ...newTracks])

    if (!currentTrack && newTracks.length > 0) {
      playTrack(newTracks[0])
    }
  }

  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handlePrevious = () => {
    if (!currentTrack) return

    const currentIndex = tracks.findIndex((track) => track.id === currentTrack.id)
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : tracks.length - 1

    if (tracks[previousIndex]) {
      playTrack(tracks[previousIndex])
    }
  }

  const handleNext = () => {
    if (!currentTrack) return

    const currentIndex = tracks.findIndex((track) => track.id === currentTrack.id)
    let nextIndex

    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * tracks.length)
    } else {
      nextIndex = currentIndex < tracks.length - 1 ? currentIndex + 1 : 0
    }

    if (tracks[nextIndex] && (repeatMode === "all" || currentIndex < tracks.length - 1)) {
      playTrack(tracks[nextIndex])
    } else if (repeatMode === "none" && currentIndex === tracks.length - 1) {
      setIsPlaying(false)
    }
  }

  const handleSeek = (value: number[]) => {
    if (audioRef.current && duration > 0) {
      const newTime = value[0]
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const playTrack = (track: Track) => {
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play()
        setIsPlaying(true)
      }
    }, 100)
  }

  const deleteTrack = (trackId: string, event: React.MouseEvent) => {
    event.stopPropagation()

    const trackToDelete = tracks.find((track) => track.id === trackId)
    if (trackToDelete) {
      URL.revokeObjectURL(trackToDelete.url)
    }

    const newTracks = tracks.filter((track) => track.id !== trackId)
    setTracks(newTracks)

    if (currentTrack?.id === trackId) {
      if (newTracks.length > 0) {
        playTrack(newTracks[0])
      } else {
        setCurrentTrack(null)
        setIsPlaying(false)
        setCurrentTime(0)
        setDuration(0)
      }
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const toggleShuffle = () => {
    setIsShuffled(!isShuffled)
  }

  const toggleRepeat = () => {
    const modes: ("none" | "one" | "all")[] = ["none", "all", "one"]
    const currentIndex = modes.indexOf(repeatMode)
    const nextIndex = (currentIndex + 1) % modes.length
    setRepeatMode(modes[nextIndex])
  }

  const getProgressPercentage = () => {
    if (duration === 0) return 0
    return (currentTime / duration) * 100
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 bg-gradient-to-r from-purple-800/80 via-green-800/80 to-blue-800/80 backdrop-blur-sm p-6 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-purple-400 bg-clip-text text-transparent">
              SoundWave
            </h1>
            <p className="text-gray-300 mt-1">Your Personal Music Experience</p>
          </div>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-black font-semibold px-6 py-3 rounded-full shadow-lg hover:shadow-green-500/25 transition-all duration-300 transform hover:scale-105"
          >
            <Upload className="w-5 h-5 mr-2" />
            Add Music
          </Button>
        </div>
      </div>

      <div className="flex flex-1 relative z-10">
        {/* Sidebar - Track List */}
        <div className="w-80 bg-black/40 backdrop-blur-sm p-6 overflow-y-auto border-r border-white/10">
          <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            Your Library
          </h2>
          {tracks.length === 0 ? (
            <div className="text-center text-gray-400 mt-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500/20 to-green-500/20 rounded-full flex items-center justify-center">
                <Music className="w-10 h-10 opacity-50" />
              </div>
              <p className="text-lg font-medium">No music files yet</p>
              <p className="text-sm mt-2 opacity-70">Click "Add Music" to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tracks.map((track, index) => (
                <Card
                  key={track.id}
                  className={`group relative p-4 cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                    currentTrack?.id === track.id
                      ? "bg-gradient-to-r from-green-600/80 to-purple-600/80 shadow-lg shadow-green-500/20 border-green-400/30"
                      : "bg-gray-800/50 hover:bg-gray-700/60 border-gray-700/50"
                  } backdrop-blur-sm border rounded-xl`}
                  onClick={() => playTrack(track)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          currentTrack?.id === track.id
                            ? "bg-gradient-to-br from-green-400 to-purple-400"
                            : "bg-gradient-to-br from-gray-600 to-gray-700"
                        }`}
                      >
                        {currentTrack?.id === track.id && isPlaying ? (
                          <div className="flex space-x-1">
                            <div className="w-1 h-4 bg-white rounded-full animate-pulse"></div>
                            <div className="w-1 h-6 bg-white rounded-full animate-pulse animation-delay-150"></div>
                            <div className="w-1 h-3 bg-white rounded-full animate-pulse animation-delay-300"></div>
                          </div>
                        ) : (
                          <Music className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full text-xs flex items-center justify-center font-bold text-black">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate text-white">{track.name}</p>
                      <p className="text-sm text-gray-300 opacity-70">Unknown Artist</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => deleteTrack(track.id, e)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-500/20 hover:text-red-400 text-gray-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Progress indicator for current track */}
                  {currentTrack?.id === track.id && (
                    <div
                      className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-green-400 to-purple-400 rounded-b-xl transition-all duration-300"
                      style={{ width: `${getProgressPercentage()}%` }}
                    ></div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {currentTrack ? (
            <div className="max-w-3xl mx-auto">
              {/* Now Playing */}
              <div className="text-center mb-12">
                <div className="relative mx-auto mb-8">
                  {/* Outer glow effect */}
                  <div
                    className={`absolute inset-0 w-80 h-80 mx-auto rounded-full transition-all duration-1000 ${
                      isPlaying
                        ? "shadow-[0_0_100px_rgba(34,197,94,0.4),0_0_200px_rgba(168,85,247,0.3)] animate-pulse"
                        : "shadow-[0_0_50px_rgba(75,85,99,0.3)]"
                    }`}
                  ></div>

                  {/* Main disk */}
                  <div className="relative w-80 h-80 mx-auto">
                    {/* Vinyl record base */}
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br from-gray-900 via-black to-gray-800 shadow-2xl transition-all duration-500 ${
                        isPlaying ? "animate-spin" : ""
                      }`}
                      style={{
                        animationDuration: isPlaying ? "3s" : "0s",
                        background: `
                          radial-gradient(circle at center, 
                            transparent 15%, 
                            rgba(0,0,0,0.1) 16%, 
                            transparent 17%,
                            transparent 25%,
                            rgba(0,0,0,0.1) 26%,
                            transparent 27%,
                            transparent 35%,
                            rgba(0,0,0,0.1) 36%,
                            transparent 37%,
                            transparent 45%,
                            rgba(0,0,0,0.1) 46%,
                            transparent 47%,
                            transparent 55%,
                            rgba(0,0,0,0.1) 56%,
                            transparent 57%,
                            transparent 65%,
                            rgba(0,0,0,0.1) 66%,
                            transparent 67%,
                            transparent 75%,
                            rgba(0,0,0,0.1) 76%,
                            transparent 77%
                          ),
                          conic-gradient(from 0deg, 
                            #1f2937, #111827, #374151, #1f2937, #111827, #374151,
                            #1f2937, #111827, #374151, #1f2937, #111827, #374151
                          )
                        `,
                      }}
                    >
                      {/* Vinyl grooves effect */}
                      <div className="absolute inset-4 rounded-full border border-gray-700/30"></div>
                      <div className="absolute inset-8 rounded-full border border-gray-700/20"></div>
                      <div className="absolute inset-12 rounded-full border border-gray-700/20"></div>
                      <div className="absolute inset-16 rounded-full border border-gray-700/20"></div>
                      <div className="absolute inset-20 rounded-full border border-gray-700/20"></div>

                      {/* Album art area */}
                      <div
                        className={`absolute inset-16 rounded-full flex items-center justify-center transition-all duration-500 ${
                          isPlaying
                            ? "bg-gradient-to-br from-purple-500 via-green-500 to-blue-500 shadow-inner"
                            : "bg-gradient-to-br from-gray-600 to-gray-800 shadow-inner"
                        }`}
                      >
                        <Music className="w-20 h-20 text-white opacity-80" />
                      </div>

                      {/* Center hole */}
                      <div className="absolute top-1/2 left-1/2 w-8 h-8 bg-black rounded-full transform -translate-x-1/2 -translate-y-1/2 shadow-inner border-2 border-gray-800">
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-gray-900 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
                      </div>

                      {/* Reflection effect */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-transparent"></div>
                    </div>

                    {/* Floating particles when playing */}
                    {isPlaying && (
                      <>
                        <div className="absolute top-10 left-10 w-2 h-2 bg-green-400 rounded-full animate-ping animation-delay-0"></div>
                        <div className="absolute top-20 right-16 w-1 h-1 bg-purple-400 rounded-full animate-ping animation-delay-1000"></div>
                        <div className="absolute bottom-16 left-20 w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping animation-delay-2000"></div>
                        <div className="absolute bottom-10 right-10 w-1 h-1 bg-green-400 rounded-full animate-ping animation-delay-3000"></div>
                        <div className="absolute top-1/2 left-4 w-1 h-1 bg-purple-400 rounded-full animate-ping animation-delay-1500"></div>
                        <div className="absolute top-1/2 right-4 w-1 h-1 bg-blue-400 rounded-full animate-ping animation-delay-2500"></div>
                      </>
                    )}

                    {/* Speed lines when playing */}
                    {isPlaying && (
                      <div className="absolute inset-0 rounded-full overflow-hidden">
                        <div className="absolute inset-0 animate-spin" style={{ animationDuration: "1s" }}>
                          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-green-400/30 to-transparent transform -translate-y-1/2"></div>
                          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-purple-400/30 to-transparent transform -translate-y-1/2 rotate-45"></div>
                          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-400/30 to-transparent transform -translate-y-1/2 rotate-90"></div>
                          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-green-400/30 to-transparent transform -translate-y-1/2 rotate-135"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  {currentTrack.name}
                </h2>
                <p className="text-xl text-gray-400">Unknown Artist</p>
              </div>

              {/* Progress Bar */}
              <div className="mb-10">
                <div className="relative">
                  <Slider
                    value={[currentTime]}
                    max={duration > 0 ? duration : 100}
                    step={0.1}
                    onValueChange={handleSeek}
                    className="w-full h-2"
                  />
                  <div
                    className="absolute top-0 h-2 bg-gradient-to-r from-green-400 to-purple-400 rounded-full pointer-events-none transition-all duration-300"
                    style={{ width: `${getProgressPercentage()}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm text-gray-400 mt-3 font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <span>{duration > 0 ? formatTime(duration) : "0:00"}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center space-x-6 mb-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleShuffle}
                  className={`w-12 h-12 rounded-full transition-all duration-300 ${
                    isShuffled
                      ? "text-green-400 bg-green-400/20 shadow-lg shadow-green-400/25"
                      : "text-gray-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Shuffle className="w-5 h-5" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePrevious}
                  className="w-14 h-14 rounded-full text-white hover:text-green-400 hover:bg-white/10 transition-all duration-300 hover:scale-110"
                >
                  <SkipBack className="w-7 h-7" />
                </Button>

                <Button
                  onClick={togglePlay}
                  className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-black shadow-2xl shadow-green-500/40 transition-all duration-300 transform hover:scale-110"
                >
                  {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNext}
                  className="w-14 h-14 rounded-full text-white hover:text-green-400 hover:bg-white/10 transition-all duration-300 hover:scale-110"
                >
                  <SkipForward className="w-7 h-7" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleRepeat}
                  className={`w-12 h-12 rounded-full transition-all duration-300 relative ${
                    repeatMode !== "none"
                      ? "text-green-400 bg-green-400/20 shadow-lg shadow-green-400/25"
                      : "text-gray-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Repeat className="w-5 h-5" />
                  {repeatMode === "one" && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 text-black text-xs font-bold rounded-full flex items-center justify-center">
                      1
                    </span>
                  )}
                </Button>
              </div>

              {/* Volume Control */}
              <div className="flex items-center justify-center space-x-4">
                <Volume2 className="w-6 h-6 text-gray-400" />
                <div className="w-40">
                  <Slider value={volume} max={100} step={1} onValueChange={setVolume} className="w-full" />
                </div>
                <span className="text-sm text-gray-400 font-mono w-10">{volume[0]}%</span>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 mt-32">
              <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-purple-500/20 to-green-500/20 rounded-full flex items-center justify-center">
                <Music className="w-16 h-16 opacity-50" />
              </div>
              <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-gray-400 to-gray-600 bg-clip-text text-transparent">
                No track selected
              </h2>
              <p className="text-lg">Add some music files and click on a track to start your journey</p>
            </div>
          )}
        </div>
      </div>

      {/* Audio Element */}
      {currentTrack && (
        <audio
          ref={audioRef}
          src={currentTrack.url}
          onLoadedData={() => {
            if (isPlaying) {
              audioRef.current?.play()
            }
          }}
        />
      )}

      {/* Hidden File Input */}
      <input ref={fileInputRef} type="file" multiple accept="audio/*" onChange={handleFileSelect} className="hidden" />
    </div>
  )
}
