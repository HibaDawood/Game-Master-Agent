export async function POST(request: Request) {
  try {
    const { action, gameState, currentMission } = await request.json()

    // Simple responses without AI for testing
    const responses = [
      "You swing your sword bravely!",
      "You search around and find something interesting!",
      "You take a deep breath and prepare for adventure!",
      "The wind blows as you make your move!",
      "Something exciting happens in your quest!",
    ]

    const randomResponse = responses[Math.floor(Math.random() * responses.length)]

    // Game logic based on action
    const newGameState = { ...gameState }
    const actionLower = action.toLowerCase()

    // Fighting monsters (Mission 1)
    if (
      (actionLower.includes("fight") || actionLower.includes("monster") || actionLower.includes("battle")) &&
      currentMission.id === 1
    ) {
      const success = Math.random() > 0.3 // 70% success rate
      if (success) {
        newGameState.missions[0].current += 1
        newGameState.gold += Math.floor(Math.random() * 20) + 10
        newGameState.health = Math.max(70, newGameState.health - 15)
      } else {
        newGameState.health = Math.max(20, newGameState.health - 25)
      }
    }

    // Searching for gold/treasure (Mission 2)
    if (
      (actionLower.includes("gold") || actionLower.includes("treasure") || actionLower.includes("search")) &&
      currentMission.id === 2
    ) {
      const goldFound = Math.floor(Math.random() * 30) + 15
      newGameState.gold += goldFound
      newGameState.missions[1].current = newGameState.gold
    }

    // Final boss fight (Mission 3)
    if (
      (actionLower.includes("dragon") || actionLower.includes("boss") || actionLower.includes("king")) &&
      currentMission.id === 3
    ) {
      const hasRequiredItems = newGameState.inventory.includes("Magic Sword") && newGameState.gold >= 200
      if (hasRequiredItems) {
        const success = Math.random() > 0.4
        if (success) {
          newGameState.missions[2].current = 1
        } else {
          newGameState.health = Math.max(10, newGameState.health - 40)
        }
      } else {
        newGameState.health = Math.max(10, newGameState.health - 50)
      }
    }

    // Healing
    if (actionLower.includes("heal") || actionLower.includes("potion")) {
      if (newGameState.inventory.includes("Health Potion")) {
        newGameState.health = Math.min(newGameState.maxHealth, newGameState.health + 40)
      }
    }

    // Exploring
    if (actionLower.includes("explore")) {
      const randomEvent = Math.random()
      if (randomEvent > 0.7) {
        newGameState.gold += Math.floor(Math.random() * 15) + 5
      } else if (randomEvent < 0.3) {
        newGameState.health = Math.max(80, newGameState.health - 10)
      }
    }

    return Response.json({
      success: true,
      content: randomResponse,
      gameState: newGameState,
    })
  } catch (error) {
    console.error("Game Error:", error)
    return Response.json({ success: false, error: "Something went wrong!" }, { status: 500 })
  }
}
