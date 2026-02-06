import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlay, FiBookOpen, FiTarget, FiTrendingUp, FiZap, FiAward,
  FiBarChart2, FiClock, FiStar, FiShield, FiUsers, FiChevronRight, FiLogOut,
} from "react-icons/fi";
import axios from "axios";
import "./Home.css";

const Home = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [questionCount, setQuestionCount] = useState(10);
  const [stats, setStats] = useState(null);
  const [quizMode, setQuizMode] = useState("standard");
  const [playerName, setPlayerName] = useState(
    localStorage.getItem("quizPlayerName") || ""
  );
  const [totalXP, setTotalXP] = useState(
    parseInt(localStorage.getItem("quizTotalXP") || "0")
  );
  const [quizzesCompleted, setQuizzesCompleted] = useState(
    parseInt(localStorage.getItem("quizCount") || "0")
  );

  useEffect(() => {
    fetchCategories();
    fetchStats();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/categories");
      setCategories(res.data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/stats");
      setStats(res.data.stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const startQuiz = () => {
    if (playerName.trim()) {
      localStorage.setItem("quizPlayerName", playerName.trim());
    }
    navigate("/quiz", {
      state: {
        category: selectedCategory,
        difficulty: selectedDifficulty,
        limit: questionCount,
        mode: quizMode,
        playerName: playerName.trim() || "Player",
      },
    });
  };

  const getLevel = () => {
    if (totalXP >= 5000) return { level: 10, title: "Math Legend", icon: "👑" };
    if (totalXP >= 3500) return { level: 8, title: "Expert", icon: "🏆" };
    if (totalXP >= 2000) return { level: 6, title: "Advanced", icon: "⭐" };
    if (totalXP >= 1000) return { level: 4, title: "Intermediate", icon: "📊" };
    if (totalXP >= 300) return { level: 2, title: "Beginner", icon: "🌱" };
    return { level: 1, title: "Newcomer", icon: "🎯" };
  };

  const levelInfo = getLevel();

  const categoryIcons = {
    Algebra: "📐", Geometry: "📏", Arithmetic: "🔢",
    Calculus: "📈", Probability: "🎲", "Number Theory": "🧮",
    Trigonometry: "📐", Logic: "🧠",
  };

  const modes = [
    { id: "standard", name: "Standard", icon: <FiPlay />, desc: "Classic quiz mode", time: "30s per question" },
    { id: "speed", name: "Speed Run", icon: <FiZap />, desc: "Race against the clock", time: "15s per question" },
    { id: "practice", name: "Practice", icon: <FiBookOpen />, desc: "No timer, learn at your pace", time: "Unlimited" },
    { id: "challenge", name: "Challenge", icon: <FiShield />, desc: "Hard only, no lifelines", time: "20s per question" },
  ];

  const features = [
    { icon: <FiBookOpen />, title: "8 Topics", desc: "From Algebra to Logic puzzles", color: "#2563eb" },
    { icon: <FiZap />, title: "Lifelines", desc: "50:50, Hints, Extra Time & Skip", color: "#06b6d4" },
    { icon: <FiStar />, title: "XP & Levels", desc: "Earn XP and level up", color: "#f59e0b" },
    { icon: <FiAward />, title: "Achievements", desc: "Unlock badges & milestones", color: "#10b981" },
    { icon: <FiUsers />, title: "Leaderboard", desc: "Compete with other players", color: "#8b5cf6" },
    { icon: <FiBarChart2 />, title: "Analytics", desc: "Track your performance", color: "#ef4444" },
  ];

  return (
    <div className="home">
      {/* Floating Math Symbols */}
      <div className="math-bg">
        {["∑", "π", "∫", "√", "∞", "Δ", "θ", "λ", "÷", "×", "±", "≈", "∂", "φ"].map(
          (symbol, i) => (
            <span key={i} className="math-symbol" style={{
              left: `${5 + (i * 7) % 90}%`, top: `${10 + (i * 13) % 80}%`,
              animationDelay: `${i * 0.7}s`, animationDuration: `${6 + i * 1.2}s`,
              fontSize: `${0.9 + (i % 3) * 0.5}rem`,
            }}>{symbol}</span>
          )
        )}
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-logo">∑</span>
          <span className="nav-title">MathQuiz</span>
        </div>
        <div className="nav-right">
          {totalXP > 0 && (
            <div className="nav-xp">
              <span className="xp-icon">{levelInfo.icon}</span>
              <span className="xp-text">{totalXP} XP</span>
            </div>
          )}
          <button className="nav-btn" onClick={() => navigate("/leaderboard")}>
            <FiUsers /> Leaderboard
          </button>
          {user && (
            <button className="nav-btn logout-btn" onClick={onLogout}>
              <FiLogOut /> Logout
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <motion.div className="hero" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <div className="hero-badge">
          <FiAward /> Interactive Math Challenge
        </div>
        <h1 className="hero-title">
          Master <span className="gradient-text">Mathematics</span>
          <br />One Quiz at a Time
        </h1>
        <p className="hero-subtitle">
          55+ questions across 8 categories with lifelines, XP, achievements, and a global leaderboard. How far can you go?
        </p>

        {stats && (
          <motion.div className="stats-row" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-item">
              <span className="stat-number">{stats.totalQuestions}+</span>
              <span className="stat-label">Questions</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">{stats.categories}</span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">4</span>
              <span className="stat-label">Game Modes</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">{quizzesCompleted}</span>
              <span className="stat-label">Your Quizzes</span>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Config Card */}
      <motion.div className="config-section" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
        <div className="config-card">
          {/* Player Name */}
          <div className="config-group">
            <label className="config-label">👤 Your Name</label>
            <input
              type="text" className="name-input" placeholder="Enter your name for the leaderboard..."
              value={playerName} onChange={(e) => setPlayerName(e.target.value)} maxLength={20}
            />
          </div>

          {/* Game Mode */}
          <div className="config-group">
            <label className="config-label">🎮 Game Mode</label>
            <div className="mode-grid">
              {modes.map((mode) => (
                <motion.button key={mode.id}
                  className={`mode-card ${quizMode === mode.id ? "active" : ""}`}
                  onClick={() => setQuizMode(mode.id)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                >
                  <div className="mode-icon">{mode.icon}</div>
                  <div className="mode-info">
                    <span className="mode-name">{mode.name}</span>
                    <span className="mode-desc">{mode.desc}</span>
                  </div>
                  <span className="mode-time">{mode.time}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="config-group">
            <label className="config-label">📚 Choose a Topic</label>
            <div className="category-grid">
              <motion.button className={`category-chip ${selectedCategory === "all" ? "active" : ""}`}
                onClick={() => setSelectedCategory("all")} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                🎯 All Topics
              </motion.button>
              {categories.map((cat) => (
                <motion.button key={cat.name}
                  className={`category-chip ${selectedCategory === cat.name ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat.name)}
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                  {categoryIcons[cat.name] || "📚"} {cat.name}
                  <span className="chip-count">{cat.count}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="config-group">
            <label className="config-label">⚡ Difficulty</label>
            <div className="difficulty-row">
              {[
                { id: "all", label: "All Levels", color: "#2563eb" },
                { id: "easy", label: "Easy", color: "#10b981" },
                { id: "medium", label: "Medium", color: "#f59e0b" },
                { id: "hard", label: "Hard", color: "#ef4444" },
              ].map((diff) => (
                <motion.button key={diff.id}
                  className={`diff-chip ${selectedDifficulty === diff.id ? "active" : ""}`}
                  style={{ "--diff-color": diff.color }}
                  onClick={() => setSelectedDifficulty(diff.id)}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  {diff.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Question Count */}
          <div className="config-group">
            <label className="config-label">
              🔢 Questions: <span className="count-badge">{questionCount}</span>
            </label>
            <input type="range" min="5" max="20" value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value))} className="range-slider" />
            <div className="range-labels">
              <span>5</span><span>10</span><span>15</span><span>20</span>
            </div>
          </div>

          {/* Start Button */}
          <motion.button className="start-btn" onClick={startQuiz}
            whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}>
            <FiPlay /> Start Quiz <FiChevronRight />
          </motion.button>
        </div>
      </motion.div>

      {/* Features */}
      <motion.div className="features-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <h2 className="section-title">Why MathQuiz?</h2>
        <div className="features-grid">
          {features.map((feature, i) => (
            <motion.div key={i} className="feature-card"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.08 }}>
              <div className="feature-icon" style={{ background: `${feature.color}12`, color: feature.color }}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="home-footer">
        <p>Built with ❤️ for math lovers • MathQuiz MERN App</p>
      </footer>
    </div>
  );
};

export default Home;
