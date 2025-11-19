import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding database...")

  // Create achievements
  const achievements = [
    {
      name: "First Steps",
      description: "Complete your first activity",
      icon: "rocket_launch",
      category: "STARTER",
      requirement: { type: "first_activity" },
      xpReward: 25
    },
    {
      name: "Getting Started",
      description: "Complete 5 activities",
      icon: "star",
      category: "STARTER",
      requirement: { type: "activities_completed", value: 5 },
      xpReward: 50
    },
    {
      name: "Dedicated Learner",
      description: "Complete 25 activities",
      icon: "military_tech",
      category: "MASTERY",
      requirement: { type: "activities_completed", value: 25 },
      xpReward: 100
    },
    {
      name: "Activity Champion",
      description: "Complete 100 activities",
      icon: "emoji_events",
      category: "MASTERY",
      requirement: { type: "activities_completed", value: 100 },
      xpReward: 250
    },
    {
      name: "Perfect Score",
      description: "Get 100% on any activity",
      icon: "verified",
      category: "MASTERY",
      requirement: { type: "perfect_scores", value: 1 },
      xpReward: 30
    },
    {
      name: "Perfectionist",
      description: "Get 10 perfect scores",
      icon: "workspace_premium",
      category: "MASTERY",
      requirement: { type: "perfect_scores", value: 10 },
      xpReward: 100
    },
    {
      name: "On Fire",
      description: "Maintain a 3-day streak",
      icon: "local_fire_department",
      category: "STREAK",
      requirement: { type: "streak", value: 3 },
      xpReward: 50
    },
    {
      name: "Week Warrior",
      description: "Maintain a 7-day streak",
      icon: "whatshot",
      category: "STREAK",
      requirement: { type: "streak", value: 7 },
      xpReward: 100
    },
    {
      name: "Streak Master",
      description: "Maintain a 30-day streak",
      icon: "auto_awesome",
      category: "STREAK",
      requirement: { type: "streak", value: 30 },
      xpReward: 500
    },
    {
      name: "Rising Star",
      description: "Reach level 5",
      icon: "grade",
      category: "MASTERY",
      requirement: { type: "level", value: 5 },
      xpReward: 100
    },
    {
      name: "XP Hunter",
      description: "Earn 1000 total XP",
      icon: "trending_up",
      category: "MASTERY",
      requirement: { type: "total_xp", value: 1000 },
      xpReward: 100
    }
  ]

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { name: achievement.name },
      update: achievement,
      create: achievement as any
    })
  }

  console.log(`Created ${achievements.length} achievements`)

  // Create a demo teacher if doesn't exist
  const demoTeacher = await prisma.user.upsert({
    where: { email: "teacher@demo.com" },
    update: {},
    create: {
      email: "teacher@demo.com",
      name: "Demo Teacher",
      role: "TEACHER"
    }
  })

  console.log("Created demo teacher:", demoTeacher.email)

  // Create sample activities
  const sampleActivities = [
    {
      title: "Basic Greetings Quiz",
      slug: "basic-greetings-quiz",
      description: "Learn common English greetings and introductions",
      type: "MULTIPLE_CHOICE",
      difficulty: "EASY",
      content: {
        questions: [
          {
            id: "q1",
            question: "What do you say when you meet someone in the morning?",
            options: ["Good night", "Good morning", "Goodbye", "Good luck"],
            correctAnswer: 1,
            explanation: "We say 'Good morning' when we meet someone before noon."
          },
          {
            id: "q2",
            question: "How do you respond to 'How are you?'",
            options: ["I'm fine, thank you", "Goodbye", "See you later", "Good night"],
            correctAnswer: 0,
            explanation: "'I'm fine, thank you' is a polite response to 'How are you?'"
          },
          {
            id: "q3",
            question: "What do you say when you leave?",
            options: ["Hello", "Good morning", "Goodbye", "How are you"],
            correctAnswer: 2,
            explanation: "We say 'Goodbye' when we are leaving."
          }
        ]
      },
      published: true,
      userId: demoTeacher.id
    },
    {
      title: "Animal Vocabulary Match",
      slug: "animal-vocabulary-match",
      description: "Match animals with their names",
      type: "MATCHING",
      difficulty: "EASY",
      content: {
        pairs: [
          { id: "p1", left: "Dog", right: "Woof woof" },
          { id: "p2", left: "Cat", right: "Meow" },
          { id: "p3", left: "Cow", right: "Moo" },
          { id: "p4", left: "Duck", right: "Quack" },
          { id: "p5", left: "Pig", right: "Oink" }
        ],
        leftLabel: "Animal",
        rightLabel: "Sound"
      },
      published: true,
      userId: demoTeacher.id
    },
    {
      title: "Color Words Flashcards",
      slug: "color-words-flashcards",
      description: "Learn color words in English",
      type: "FLASHCARDS",
      difficulty: "EASY",
      content: {
        cards: [
          { id: "c1", front: "Red", back: "The color of apples and fire trucks" },
          { id: "c2", front: "Blue", back: "The color of the sky and ocean" },
          { id: "c3", front: "Green", back: "The color of grass and leaves" },
          { id: "c4", front: "Yellow", back: "The color of the sun and bananas" },
          { id: "c5", front: "Orange", back: "The color of oranges and carrots" }
        ],
        frontLabel: "Color",
        backLabel: "Description"
      },
      published: true,
      userId: demoTeacher.id
    },
    {
      title: "Simple Sentences",
      slug: "simple-sentences",
      description: "Complete simple English sentences",
      type: "FILL_IN_BLANKS",
      difficulty: "EASY",
      content: {
        text: "The cat {{blank1}} on the mat. The dog {{blank2}} in the park. I {{blank3}} to school every day.",
        blanks: [
          { id: "blank1", answer: "sits", hint: "What does a cat do on a mat?" },
          { id: "blank2", answer: "plays", hint: "What do dogs do in parks?" },
          { id: "blank3", answer: "go", hint: "How do you get to school?" }
        ],
        showWordBank: true
      },
      published: true,
      userId: demoTeacher.id
    },
    {
      title: "Fruit Word Scramble",
      slug: "fruit-word-scramble",
      description: "Unscramble the letters to spell fruit names",
      type: "WORD_SCRAMBLE",
      difficulty: "EASY",
      content: {
        words: [
          { id: "w1", word: "apple", hint: "A red or green fruit" },
          { id: "w2", word: "banana", hint: "A yellow curved fruit" },
          { id: "w3", word: "orange", hint: "Named after its color" },
          { id: "w4", word: "grape", hint: "Small purple or green fruit" },
          { id: "w5", word: "mango", hint: "Tropical fruit from India" }
        ]
      },
      published: true,
      userId: demoTeacher.id
    }
  ]

  for (const activity of sampleActivities) {
    await prisma.activity.upsert({
      where: { slug: activity.slug },
      update: {},
      create: activity as any
    })
  }

  console.log(`Created ${sampleActivities.length} sample activities`)

  console.log("Seeding complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
