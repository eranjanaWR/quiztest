const express = require("express");
const cors = require("cors");
const questions = require("./data/questions");

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory leaderboard
let leaderboard = [
  { name: "MathWizard", score: 95, total: 10, xp: 2400, date: "2026-02-01", category: "All Topics" },
  { name: "NumberNinja", score: 88, total: 10, xp: 2100, date: "2026-02-02", category: "Algebra" },
  { name: "CalcKing", score: 80, total: 10, xp: 1800, date: "2026-02-03", category: "Calculus" },
  { name: "GeoMaster", score: 90, total: 10, xp: 2200, date: "2026-02-04", category: "Geometry" },
  { name: "ProbStar", score: 70, total: 10, xp: 1500, date: "2026-02-05", category: "Probability" },
];

// Achievement definitions
const achievements = [
  { id: "first_quiz", name: "First Steps", description: "Complete your first quiz", icon: "🎯", xp: 50 },
  { id: "perfect_score", name: "Perfect Score", description: "Get 100% on a quiz", icon: "💎", xp: 500 },
  { id: "speed_demon", name: "Speed Demon", description: "Answer 5 questions with 20+ seconds remaining", icon: "⚡", xp: 200 },
  { id: "streak_5", name: "On Fire", description: "Get a 5-answer streak", icon: "🔥", xp: 150 },
  { id: "streak_10", name: "Unstoppable", description: "Get a 10-answer streak", icon: "💫", xp: 300 },
  { id: "all_categories", name: "Renaissance", description: "Complete quizzes in all categories", icon: "🌟", xp: 400 },
  { id: "hard_master", name: "Hard Mode Hero", description: "Score 80%+ on hard difficulty", icon: "🏆", xp: 350 },
  { id: "no_lifelines", name: "Pure Genius", description: "Complete a quiz without using lifelines", icon: "🧠", xp: 250 },
  { id: "quiz_10", name: "Dedicated", description: "Complete 10 quizzes", icon: "📚", xp: 200 },
  { id: "xp_1000", name: "XP Hunter", description: "Earn 1000 total XP", icon: "⭐", xp: 100 },
];

// Get all questions
app.get("/api/questions", (req, res) => {
  const { category, difficulty, limit } = req.query;

  let filtered = [...questions];

  if (category) {
    filtered = filtered.filter(
      (q) => q.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (difficulty) {
    filtered = filtered.filter(
      (q) => q.difficulty.toLowerCase() === difficulty.toLowerCase()
    );
  }

  // Shuffle questions
  filtered.sort(() => Math.random() - 0.5);

  if (limit) {
    filtered = filtered.slice(0, parseInt(limit));
  }

  // Remove correctAnswer from response for security, keep hint
  const sanitized = filtered.map(({ correctAnswer, explanation, ...rest }) => rest);

  res.json({
    success: true,
    total: sanitized.length,
    questions: sanitized,
  });
});

// Check answer
app.post("/api/check-answer", (req, res) => {
  const { questionId, selectedAnswer } = req.body;

  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    return res.status(404).json({ success: false, message: "Question not found" });
  }

  const isCorrect = question.correctAnswer === selectedAnswer;

  // XP calculation
  let xpEarned = 0;
  if (isCorrect) {
    const diffMultiplier = { easy: 1, medium: 2, hard: 3 };
    xpEarned = 50 * (diffMultiplier[question.difficulty] || 1);
  }

  res.json({
    success: true,
    isCorrect,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
    xpEarned,
  });
});

// 50:50 Lifeline - Remove 2 wrong answers
app.post("/api/lifeline/fifty-fifty", (req, res) => {
  const { questionId } = req.body;
  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    return res.status(404).json({ success: false, message: "Question not found" });
  }

  const wrongIndices = question.options
    .map((_, idx) => idx)
    .filter((idx) => idx !== question.correctAnswer);

  // Shuffle and take 2 wrong answers to eliminate
  const shuffled = wrongIndices.sort(() => Math.random() - 0.5);
  const eliminated = shuffled.slice(0, 2);

  res.json({ success: true, eliminatedIndices: eliminated });
});

// Hint Lifeline
app.post("/api/lifeline/hint", (req, res) => {
  const { questionId } = req.body;
  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    return res.status(404).json({ success: false, message: "Question not found" });
  }

  res.json({ success: true, hint: question.hint || "Think carefully about this problem!" });
});

// Get categories
app.get("/api/categories", (req, res) => {
  const categories = [...new Set(questions.map((q) => q.category))];
  const categoryDetails = categories.map((cat) => ({
    name: cat,
    count: questions.filter((q) => q.category === cat).length,
    difficulties: {
      easy: questions.filter((q) => q.category === cat && q.difficulty === "easy").length,
      medium: questions.filter((q) => q.category === cat && q.difficulty === "medium").length,
      hard: questions.filter((q) => q.category === cat && q.difficulty === "hard").length,
    },
  }));
  res.json({ success: true, categories: categoryDetails });
});

// Get quiz stats
app.get("/api/stats", (req, res) => {
  const stats = {
    totalQuestions: questions.length,
    categories: [...new Set(questions.map((q) => q.category))].length,
    difficulties: {
      easy: questions.filter((q) => q.difficulty === "easy").length,
      medium: questions.filter((q) => q.difficulty === "medium").length,
      hard: questions.filter((q) => q.difficulty === "hard").length,
    },
  };
  res.json({ success: true, stats });
});

// Leaderboard
app.get("/api/leaderboard", (req, res) => {
  const sorted = [...leaderboard].sort((a, b) => b.xp - a.xp).slice(0, 20);
  res.json({ success: true, leaderboard: sorted });
});

app.post("/api/leaderboard", (req, res) => {
  const { name, score, total, xp, category } = req.body;
  const entry = {
    name: name || "Anonymous",
    score,
    total,
    xp: xp || 0,
    category: category || "All Topics",
    date: new Date().toISOString().split("T")[0],
  };
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.xp - a.xp);
  if (leaderboard.length > 50) leaderboard = leaderboard.slice(0, 50);
  res.json({ success: true, entry, rank: leaderboard.indexOf(entry) + 1 });
});

// Achievements
app.get("/api/achievements", (req, res) => {
  res.json({ success: true, achievements });
});

app.listen(PORT, () => {
  console.log(`🚀 Math Quiz API running on http://localhost:${PORT}`);
});
