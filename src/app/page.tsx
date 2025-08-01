"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Crown, Target, CheckCircle, AlertCircle } from "lucide-react"

interface GameMessage {
  id: string
  type: "story" | "action" | "success" | "failure" | "mission"
  content: string
}

interface Mission {
  id: number
  title: string
  description: string
  target: number
  current: number
  completed: boolean
  reward: string
}

interface GameState {
  playerName: string
  health: number
  maxHealth: number
  gold: number
  level: number
  currentMission: number
  missions: Mission[]
  inventory: string[]
  gamePhase: "setup" | "playing" | "mission-complete" | "game-over" | "victory"
  totalScore: number
}

export default function AdventureQuest() {
  const [messages, setMessages] = useState<GameMessage[]>([])
  const [input, setInput] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  // Remove this line:
  // const [messageCounter, setMessageCounter] = useState(0)

  const [gameState, setGameState] = useState<GameState>({
    playerName: "",
    health: 100,
    maxHealth: 100,
    gold: 50,
    level: 1,
    currentMission: 0,
    missions: [
      {
        id: 1,
        title: "🗡️ First Battle",
        description: "Defeat 3 monsters to prove your courage",
        target: 3,
        current: 0,
        completed: false,
        reward: "100 Gold + Magic Sword",
      },
      {
        id: 2,
        title: "💰 Treasure Hunter",
        description: "Collect 200 gold pieces",
        target: 200,
        current: 50,
        completed: false,
        reward: "Health Potion + Shield",
      },
      {
        id: 3,
        title: "🏰 Final Boss",
        description: "Defeat the Dragon King to save the kingdom",
        target: 1,
        current: 0,
        completed: false,
        reward: "Crown of Victory + 1000 Gold",
      },
    ],
    inventory: ["Basic Sword", "Health Potion"],
    gamePhase: "setup",
    totalScore: 0,
  })

  const startGame = () => {
    if (!playerName.trim()) return

    setGameState((prev) => ({
      ...prev,
      playerName: playerName.trim(),
      gamePhase: "playing",
    }))

    addMessage(
      "story",
      `🌟 Welcome ${playerName}! You are a brave hero in the Kingdom of Eldoria. The land is in danger and needs your help!`,
    )
    addMessage("mission", `🎯 MISSION 1: ${gameState.missions[0].title} - ${gameState.missions[0].description}`)
  }

  const addMessage = (type: GameMessage["type"], content: string) => {
    const newMessage: GameMessage = {
      id: `msg-${Math.random().toString(36).substr(2, 9)}-${Date.now()}`, // Random + timestamp
      type,
      content,
    }
    setMessages((prev) => [...prev, newMessage])
  }

  const checkMissionProgress = (newGameState: GameState) => {
    const currentMission = newGameState.missions[newGameState.currentMission]

    if (currentMission && !currentMission.completed) {
      // Check if mission is completed
      if (currentMission.current >= currentMission.target) {
        currentMission.completed = true
        newGameState.totalScore += 100

        addMessage("success", `🎉 MISSION COMPLETED! ${currentMission.title}`)
        addMessage("success", `🎁 Reward: ${currentMission.reward}`)

        // Give rewards
        if (currentMission.id === 1) {
          newGameState.gold += 100
          newGameState.inventory.push("Magic Sword")
        } else if (currentMission.id === 2) {
          newGameState.inventory.push("Health Potion", "Magic Shield")
        } else if (currentMission.id === 3) {
          newGameState.gold += 1000
          newGameState.inventory.push("Crown of Victory")
          newGameState.gamePhase = "victory"
          addMessage("success", "🏆 CONGRATULATIONS! You have saved the kingdom and won the game!")
          return newGameState
        }

        // Move to next mission
        if (newGameState.currentMission < newGameState.missions.length - 1) {
          newGameState.currentMission += 1
          const nextMission = newGameState.missions[newGameState.currentMission]
          addMessage("mission", `🎯 NEW MISSION: ${nextMission.title} - ${nextMission.description}`)
          newGameState.gamePhase = "playing"
        }
      }
    }

    return newGameState
  }

  const handleAction = async () => {
    if (!input.trim() || isLoading || gameState.gamePhase !== "playing") return

    const action = input.trim()
    setInput("")
    setIsLoading(true)

    addMessage("action", `${gameState.playerName}: ${action}`)

    try {
      const response = await fetch("/api/adventure-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          gameState,
          currentMission: gameState.missions[gameState.currentMission],
        }),
      })

      const result = await response.json()

      if (result.success) {
        addMessage("story", result.content)

        let newGameState = { ...gameState, ...result.gameState }

        // Check for game over
        if (newGameState.health <= 0) {
          newGameState.gamePhase = "game-over"
          addMessage("failure", "💀 GAME OVER! Your health reached zero. The kingdom falls into darkness...")
          setGameState(newGameState)
          setIsLoading(false)
          return
        }

        // Check mission progress
        newGameState = checkMissionProgress(newGameState)
        setGameState(newGameState)
      } else {
        addMessage("failure", "Something went wrong. Try again!")
      }
    } catch (error) {
      addMessage("failure", "Connection error. Please try again!")
    } finally {
      setIsLoading(false)
    }
  }

  const restartGame = () => {
    setMessages([])
    setPlayerName("")
    setGameState({
      playerName: "",
      health: 100,
      maxHealth: 100,
      gold: 50,
      level: 1,
      currentMission: 0,
      missions: [
        {
          id: 1,
          title: "🗡️ First Battle",
          description: "Defeat 3 monsters to prove your courage",
          target: 3,
          current: 0,
          completed: false,
          reward: "100 Gold + Magic Sword",
        },
        {
          id: 2,
          title: "💰 Treasure Hunter",
          description: "Collect 200 gold pieces",
          target: 200,
          current: 50,
          completed: false,
          reward: "Health Potion + Shield",
        },
        {
          id: 3,
          title: "🏰 Final Boss",
          description: "Defeat the Dragon King to save the kingdom",
          target: 1,
          current: 0,
          completed: false,
          reward: "Crown of Victory + 1000 Gold",
        },
      ],
      inventory: ["Basic Sword", "Health Potion"],
      gamePhase: "setup",
      totalScore: 0,
    })
  }

  const quickActions = [
    { text: "⚔️ Fight Monster", action: "I want to fight a monster" },
    { text: "🔍 Search for Gold", action: "I search for treasure and gold" },
    { text: "💊 Use Health Potion", action: "I use a health potion to heal myself" },
    { text: "🏃 Explore Area", action: "I explore the area around me" },
  ]

  // Setup Phase
  if (gameState.gamePhase === "setup") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/95">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-purple-800">🏰 Adventure Quest</CardTitle>
            <p className="text-gray-600">Save the Kingdom of Eldoria!</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Enter Your Hero Name:</label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                className="text-lg"
                onKeyPress={(e) => e.key === "Enter" && startGame()}
              />
            </div>
            <Button
              onClick={startGame}
              disabled={!playerName.trim()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-lg py-3"
            >
              🚀 Start Adventure!
            </Button>

            <div className="text-center text-sm text-gray-600 space-y-2">
              <p>
                <strong>🎯 Goal:</strong> Complete 3 missions to save the kingdom!
              </p>
              <p>
                <strong>⚠️ Warning:</strong> Do not let your health reach zero!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Game Over or Victory
  if (gameState.gamePhase === "game-over" || gameState.gamePhase === "victory") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-800 to-black flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/95">
          <CardHeader className="text-center">
            <CardTitle
              className={`text-3xl font-bold ${gameState.gamePhase === "victory" ? "text-green-600" : "text-red-600"}`}
            >
              {gameState.gamePhase === "victory" ? "🏆 VICTORY!" : "💀 GAME OVER"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="space-y-2">
              <p className="text-lg">
                Final Score: <strong>{gameState.totalScore}</strong>
              </p>
              <p>
                Gold Collected: <strong>{gameState.gold}</strong>
              </p>
              <p>
                Missions Completed: <strong>{gameState.missions.filter((m) => m.completed).length}/3</strong>
              </p>
            </div>

            {gameState.gamePhase === "victory" && (
              <div className="bg-green-100 p-4 rounded-lg">
                <p className="text-green-800 font-semibold">🎉 You are the Hero of Eldoria!</p>
                <p className="text-green-700">The kingdom is saved and peace is restored!</p>
              </div>
            )}

            {gameState.gamePhase === "game-over" && (
              <div className="bg-red-100 p-4 rounded-lg">
                <p className="text-red-800 font-semibold">💔 The kingdom has fallen...</p>
                <p className="text-red-700">Better luck next time, brave hero!</p>
              </div>
            )}

            <Button onClick={restartGame} className="w-full bg-blue-600 hover:bg-blue-700">
              🔄 Play Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Main Game
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-600 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-2">
            <Crown className="h-8 w-8 text-yellow-400" />
            {gameState.playerName} Quest
          </h1>
          <p className="text-white">Save the Kingdom of Eldoria!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Player Stats */}
          <div className="space-y-4">
            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle className="text-center">📊 Hero Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span>❤️ Health</span>
                    <span>
                      {gameState.health}/{gameState.maxHealth}
                    </span>
                  </div>
                  <Progress value={(gameState.health / gameState.maxHealth) * 100} className="h-4" />
                </div>

                <div className="text-center space-y-2">
                  <div className="text-xl">💰 {gameState.gold} Gold</div>
                  <div className="text-lg">🏆 Score: {gameState.totalScore}</div>
                </div>
              </CardContent>
            </Card>

            {/* Current Mission */}
            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Current Mission
                </CardTitle>
              </CardHeader>
              <CardContent>
                {gameState.currentMission < gameState.missions.length ? (
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-bold">{gameState.missions[gameState.currentMission].title}</h3>
                      <p className="text-sm text-gray-600">
                        {gameState.missions[gameState.currentMission].description}
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>
                          {gameState.missions[gameState.currentMission].current}/
                          {gameState.missions[gameState.currentMission].target}
                        </span>
                      </div>
                      <Progress
                        value={
                          (gameState.missions[gameState.currentMission].current /
                            gameState.missions[gameState.currentMission].target) *
                          100
                        }
                        className="h-3"
                      />
                    </div>
                    <div className="text-xs text-blue-600">
                      🎁 Reward: {gameState.missions[gameState.currentMission].reward}
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-green-600 font-bold">All missions completed!</p>
                )}
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle>🎒 Inventory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {gameState.inventory.map((item, index) => (
                    <div key={index} className="bg-blue-100 p-2 rounded text-center text-sm">
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Game Story */}
          <div className="lg:col-span-2">
            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle>📖 Adventure Story</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96 mb-4 p-4 bg-gray-50 rounded">
                  <div className="space-y-3">
                    {messages.map((message) => (
                      <div key={message.id} className="space-y-1">
                        <div
                          className={`p-3 rounded shadow-sm ${
                            message.type === "story"
                              ? "bg-blue-100"
                              : message.type === "action"
                                ? "bg-gray-100"
                                : message.type === "success"
                                  ? "bg-green-100"
                                  : message.type === "failure"
                                    ? "bg-red-100"
                                    : message.type === "mission"
                                      ? "bg-yellow-100"
                                      : "bg-white"
                          }`}
                        >
                          {message.type === "success" && <CheckCircle className="inline h-4 w-4 text-green-600 mr-2" />}
                          {message.type === "failure" && <AlertCircle className="inline h-4 w-4 text-red-600 mr-2" />}
                          {message.type === "mission" && <Target className="inline h-4 w-4 text-yellow-600 mr-2" />}
                          {message.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="What do you want to do?"
                      className="text-lg"
                      onKeyPress={(e) => e.key === "Enter" && handleAction()}
                      disabled={isLoading}
                    />
                    <Button onClick={handleAction} disabled={isLoading || !input.trim()} className="px-6">
                      {isLoading ? "⏳" : "Go!"}
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {quickActions.map((action, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        onClick={() => {
                          setInput(action.action)
                          setTimeout(handleAction, 100)
                        }}
                        disabled={isLoading}
                        className="text-sm"
                      >
                        {action.text}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mission Progress */}
        <Card className="mt-4 bg-white/90">
          <CardHeader>
            <CardTitle>🎯 All Missions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {gameState.missions.map((mission, index) => (
                <div
                  key={mission.id}
                  className={`p-4 rounded-lg border-2 ${
                    mission.completed
                      ? "bg-green-100 border-green-400"
                      : index === gameState.currentMission
                        ? "bg-yellow-100 border-yellow-400"
                        : "bg-gray-100 border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {mission.completed ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : index === gameState.currentMission ? (
                      <Target className="h-5 w-5 text-yellow-600" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-gray-400"></div>
                    )}
                    <h3 className="font-bold">{mission.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{mission.description}</p>
                  <div className="text-xs">
                    Progress: {mission.current}/{mission.target}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
