import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import {
  FiHome, FiRotateCcw, FiCheckCircle, FiXCircle, FiAward,
  FiTrendingUp, FiClock, FiTarget, FiChevronDown, FiChevronUp,
  FiStar, FiZap, FiUsers, FiSkipForward,
} from "react-icons/fi";
import axios from "axios";
import "./Results.css";

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { score, total, answers, category, totalXP, bestStreak, mode, playerName, lifelinesUsed } = location.state || {};
  const [showConfetti, setShowConfetti] = useState(false);
  const [expandedAnswer, setExpandedAnswer] = useState(null);
  const [leaderboardRank, setLeaderboardRank] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [showAchievements, setShowAchievements] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  const percentage = total ? Math.round((score / total) * 100) : 0;

  useEffect(() => {
    if (percentage >= 70) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    }
    if (location.state) {
      submitToLeaderboard();
      checkAchievements();
    }
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []); // eslint-disable-line

  const submitToLeaderboard = async () => {
    try {
      const res = await axios.post("http://localhost:5001/api/leaderboard", {
        name: playerName || "Player", score: percentage, total, xp: totalXP,
        category: category === "all" ? "All Topics" : category,
      });
      setLeaderboardRank(res.data.rank);
    } catch (e) { console.error(e); }
  };

  const checkAchievements = () => {
    const earned = [];
    const stored = JSON.parse(localStorage.getItem("quizAchievements") || "[]");
    const quizCount = parseInt(localStorage.getItem("quizCount") || "1");

    if (!stored.includes("first_quiz")) earned.push({ id: "first_quiz", name: "First Steps", icon: "🎯", xp: 50 });
    if (percentage === 100 && !stored.includes("perfect_score")) earned.push({ id: "perfect_score", name: "Perfect Score", icon: "💎", xp: 500 });
    if (bestStreak >= 5 && !stored.includes("streak_5")) earned.push({ id: "streak_5", name: "On Fire", icon: "🔥", xp: 150 });
    if (bestStreak >= 10 && !stored.includes("streak_10")) earned.push({ id: "streak_10", name: "Unstoppable", icon: "💫", xp: 300 });
    if (mode === "challenge" && percentage >= 80 && !stored.includes("hard_master")) earned.push({ id: "hard_master", name: "Hard Mode Hero", icon: "🏆", xp: 350 });
    if (lifelinesUsed === 0 && !stored.includes("no_lifelines")) earned.push({ id: "no_lifelines", name: "Pure Genius", icon: "🧠", xp: 250 });
    if (quizCount >= 10 && !stored.includes("quiz_10")) earned.push({ id: "quiz_10", name: "Dedicated", icon: "📚", xp: 200 });
    const cumulativeXP = parseInt(localStorage.getItem("quizTotalXP") || "0");
    if (cumulativeXP >= 1000 && !stored.includes("xp_1000")) earned.push({ id: "xp_1000", name: "XP Hunter", icon: "⭐", xp: 100 });

    if (earned.length > 0) {
      const newStored = [...stored, ...earned.map((a) => a.id)];
      localStorage.setItem("quizAchievements", JSON.stringify(newStored));
      setAchievements(earned);
      setTimeout(() => setShowAchievements(true), 1500);
    }
  };

  if (!location.state) return (
    <div className="results-empty">
      <p>No results to display.</p>
      <button onClick={() => navigate("/")} className="home-btn"><FiHome /> Go Home</button>
    </div>
  );

  const getGrade = () => {
    if (percentage >= 90) return { grade: "A+", emoji: "🏆", message: "Outstanding! You're a math genius!", color: "#10b981" };
    if (percentage >= 80) return { grade: "A", emoji: "🌟", message: "Excellent work! Almost perfect!", color: "#06b6d4" };
    if (percentage >= 70) return { grade: "B", emoji: "👏", message: "Great job! Keep it up!", color: "#2563eb" };
    if (percentage >= 60) return { grade: "C", emoji: "💪", message: "Good effort! Room for improvement.", color: "#f59e0b" };
    if (percentage >= 50) return { grade: "D", emoji: "📚", message: "Keep practicing, you'll get there!", color: "#f97316" };
    return { grade: "F", emoji: "🎯", message: "Don't give up! Practice makes perfect!", color: "#ef4444" };
  };

  const gradeInfo = getGrade();
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = answers.filter((a) => !a.isCorrect && !a.timedOut && !a.skipped).length;
  const timedOutCount = answers.filter((a) => a.timedOut).length;
  const skippedCount = answers.filter((a) => a.skipped).length;

  return (
    <div className="results">
      {showConfetti && (
        <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={300}
          colors={["#2563eb", "#06b6d4", "#f472b6", "#f59e0b", "#10b981", "#8b5cf6"]} />
      )}

      {/* Achievement Modal */}
      <AnimatePresence>
        {showAchievements && achievements.length > 0 && (
          <motion.div className="achievement-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="achievement-modal"
              initial={{ scale: 0.8, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 30 }}>
              <h2 className="ach-title">🎉 Achievement Unlocked!</h2>
              <div className="ach-list">
                {achievements.map((ach, i) => (
                  <motion.div key={ach.id} className="ach-item"
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}>
                    <span className="ach-icon">{ach.icon}</span>
                    <div className="ach-info">
                      <span className="ach-name">{ach.name}</span>
                      <span className="ach-xp">+{ach.xp} XP</span>
                    </div>
                  </motion.div>
                ))}
              </div>
              <button className="ach-close-btn" onClick={() => setShowAchievements(false)}>Awesome! 🎊</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score Card */}
      <motion.div className="score-card"
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}>
        <div className="score-emoji">{gradeInfo.emoji}</div>
        <h1 className="score-title">Quiz Complete!</h1>

        {/* Circular Score */}
        <div className="score-circle-wrap">
          <svg className="score-svg" viewBox="0 0 120 120">
            <circle className="score-bg-circle" cx="60" cy="60" r="52" />
            <motion.circle className="score-fill-circle" cx="60" cy="60" r="52"
              style={{ stroke: gradeInfo.color }}
              initial={{ strokeDashoffset: 326.7 }}
              animate={{ strokeDashoffset: 326.7 - (326.7 * percentage) / 100 }}
              transition={{ duration: 1.5, ease: "easeOut" }} />
          </svg>
          <div className="score-center">
            <span className="score-percent" style={{ color: gradeInfo.color }}>{percentage}%</span>
            <span className="score-grade">{gradeInfo.grade}</span>
          </div>
        </div>

        <p className="score-message">{gradeInfo.message}</p>
        <p className="score-detail">
          You got <strong>{score}</strong> out of <strong>{total}</strong> questions correct
        </p>

        {/* XP & Streak Row */}
        <div className="xp-streak-row">
          <div className="xp-earned-badge">
            <FiStar /> <strong>{totalXP}</strong> XP Earned
          </div>
          {bestStreak >= 3 && (
            <div className="streak-badge">
              🔥 Best Streak: <strong>{bestStreak}</strong>
            </div>
          )}
          {leaderboardRank && (
            <div className="rank-badge">
              <FiUsers /> Rank #{leaderboardRank}
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card correct"><FiCheckCircle /><span className="stat-val">{correctCount}</span><span className="stat-lbl">Correct</span></div>
          <div className="stat-card wrong"><FiXCircle /><span className="stat-val">{wrongCount}</span><span className="stat-lbl">Wrong</span></div>
          <div className="stat-card timeout"><FiClock /><span className="stat-val">{timedOutCount}</span><span className="stat-lbl">Timed Out</span></div>
          <div className="stat-card skipped"><FiSkipForward /><span className="stat-val">{skippedCount}</span><span className="stat-lbl">Skipped</span></div>
          <div className="stat-card accuracy"><FiTarget /><span className="stat-val">{percentage}%</span><span className="stat-lbl">Accuracy</span></div>
          <div className="stat-card xp"><FiZap /><span className="stat-val">{totalXP}</span><span className="stat-lbl">XP</span></div>
        </div>

        {/* Action Buttons */}
        <div className="action-btns">
          <motion.button className="retry-btn"
            onClick={() => navigate("/quiz", { state: { category, limit: total, mode, playerName, difficulty: "all" } })}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <FiRotateCcw /> Try Again
          </motion.button>
          <motion.button className="leaderboard-btn"
            onClick={() => navigate("/leaderboard")}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <FiUsers /> Leaderboard
          </motion.button>
          <motion.button className="home-btn-result"
            onClick={() => navigate("/")}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <FiHome /> Home
          </motion.button>
        </div>
      </motion.div>

      {/* Answer Review */}
      <motion.div className="review-section"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="review-title"><FiTrendingUp /> Review Your Answers</h2>
        <div className="review-list">
          {answers.map((answer, idx) => (
            <motion.div key={idx}
              className={`review-item ${answer.isCorrect ? "correct" : answer.skipped ? "skipped" : "wrong"}`}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + idx * 0.04 }}>
              <div className="review-header" onClick={() => setExpandedAnswer(expandedAnswer === idx ? null : idx)}>
                <div className="review-status">
                  {answer.isCorrect ? <FiCheckCircle className="status-icon correct" /> :
                   answer.skipped ? <FiSkipForward className="status-icon skipped" /> :
                   <FiXCircle className="status-icon wrong" />}
                  <span className="review-q-num">Q{idx + 1}</span>
                </div>
                <span className="review-q-text">{answer.question}</span>
                {expandedAnswer === idx ? <FiChevronUp className="expand-icon" /> : <FiChevronDown className="expand-icon" />}
              </div>

              {expandedAnswer === idx && (
                <motion.div className="review-detail"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                  {answer.timedOut ? <p className="review-timeout">⏰ Time ran out!</p>
                   : answer.skipped ? <p className="review-skipped">⏭️ Skipped this question</p>
                   : (
                    <>
                      <div className="review-answers-row">
                        <div className={`review-answer ${answer.isCorrect ? "your-correct" : "your-wrong"}`}>
                          <span className="answer-label">Your Answer:</span>
                          <span>{answer.options ? answer.options[answer.selected] : `Option ${answer.selected + 1}`}</span>
                        </div>
                        {!answer.isCorrect && (
                          <div className="review-answer correct-answer">
                            <span className="answer-label">Correct Answer:</span>
                            <span>{answer.options ? answer.options[answer.correct] : `Option ${answer.correct + 1}`}</span>
                          </div>
                        )}
                      </div>
                      {answer.explanation && <p className="review-explanation">💡 {answer.explanation}</p>}
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Results;
