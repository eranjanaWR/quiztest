import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiClock, FiHash, FiChevronRight, FiCheckCircle, FiXCircle,
  FiInfo, FiArrowLeft, FiZap, FiEye, FiSkipForward, FiStar,
} from "react-icons/fi";
import axios from "axios";
import "./Quiz.css";

const Quiz = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { category, difficulty, limit, mode, playerName } =
    location.state || { category: "all", difficulty: "all", limit: 10, mode: "standard", playerName: "Player" };

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExplanation, setShowExplanation] = useState(false);

  // Timer
  const getTimerMax = () => {
    if (mode === "speed") return 15;
    if (mode === "challenge") return 20;
    if (mode === "practice") return 999;
    return 30;
  };
  const timerMax = getTimerMax();
  const [timer, setTimer] = useState(timerMax);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // XP
  const [totalXP, setTotalXP] = useState(0);
  const [xpPopup, setXpPopup] = useState(null);

  // Streak
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showStreakAnim, setShowStreakAnim] = useState(false);

  // Lifelines
  const isChallenge = mode === "challenge";
  const [lifelines, setLifelines] = useState({
    fiftyFifty: isChallenge ? 0 : 1,
    hint: isChallenge ? 0 : 2,
    extraTime: isChallenge ? 0 : 1,
    skip: isChallenge ? 0 : 1,
  });
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [hintText, setHintText] = useState("");
  const [lifelinesUsed, setLifelinesUsed] = useState(0);

  // Combo multiplier
  const getMultiplier = () => {
    if (streak >= 10) return 3;
    if (streak >= 5) return 2;
    if (streak >= 3) return 1.5;
    return 1;
  };

  useEffect(() => { fetchQuestions(); }, []); // eslint-disable-line

  useEffect(() => {
    let interval;
    if (isTimerRunning && timer > 0 && mode !== "practice") {
      interval = setInterval(() => setTimer((p) => p - 1), 1000);
    } else if (timer === 0 && isTimerRunning && mode !== "practice") {
      handleTimeUp();
    }
    return () => clearInterval(interval);
  }, [timer, isTimerRunning]); // eslint-disable-line

  const fetchQuestions = async () => {
    try {
      const params = { limit };
      if (category !== "all") params.category = category;
      if (difficulty !== "all") params.difficulty = difficulty;
      const res = await axios.get("http://localhost:5001/api/questions", { params });
      setQuestions(res.data.questions);
      setLoading(false);
    } catch (error) {
      console.error("Error:", error);
      setLoading(false);
    }
  };

  const handleTimeUp = useCallback(() => {
    setIsTimerRunning(false);
    setStreak(0);
    setAnswerResult({ isCorrect: false, explanation: "Time's up!" });
    setAnswers((prev) => [...prev, {
      questionId: questions[currentIndex]?.id,
      question: questions[currentIndex]?.question,
      selected: -1, correct: null, isCorrect: false, timedOut: true,
    }]);
  }, [currentIndex, questions]);

  const handleAnswer = async (index) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    setIsTimerRunning(false);

    try {
      const res = await axios.post("http://localhost:5001/api/check-answer", {
        questionId: questions[currentIndex].id,
        selectedAnswer: index,
      });
      const result = res.data;
      setAnswerResult(result);
      setShowExplanation(true);

      if (result.isCorrect) {
        setScore((p) => p + 1);
        const newStreak = streak + 1;
        setStreak(newStreak);
        if (newStreak > bestStreak) setBestStreak(newStreak);
        if (newStreak >= 3) { setShowStreakAnim(true); setTimeout(() => setShowStreakAnim(false), 1500); }

        const multiplier = getMultiplier();
        const xpGained = Math.round(result.xpEarned * multiplier);
        setTotalXP((p) => p + xpGained);
        setXpPopup({ amount: xpGained, multiplier });
        setTimeout(() => setXpPopup(null), 2000);
      } else {
        setStreak(0);
      }

      setAnswers((prev) => [...prev, {
        questionId: questions[currentIndex].id,
        question: questions[currentIndex].question,
        options: questions[currentIndex].options,
        selected: index, correct: result.correctAnswer,
        isCorrect: result.isCorrect, explanation: result.explanation, timedOut: false,
      }]);
    } catch (error) { console.error("Error:", error); }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((p) => p + 1);
      setSelectedAnswer(null); setAnswerResult(null);
      setShowExplanation(false); setTimer(timerMax);
      setIsTimerRunning(true); setEliminatedOptions([]);
      setShowHint(false); setHintText("");
    } else {
      const quizCount = parseInt(localStorage.getItem("quizCount") || "0") + 1;
      const prevXP = parseInt(localStorage.getItem("quizTotalXP") || "0");
      localStorage.setItem("quizCount", quizCount);
      localStorage.setItem("quizTotalXP", prevXP + totalXP);

      navigate("/results", {
        state: { score, total: questions.length, answers, category, totalXP, bestStreak, mode, playerName, lifelinesUsed },
      });
    }
  };

  // Lifeline handlers
  const useFiftyFifty = async () => {
    if (lifelines.fiftyFifty <= 0 || selectedAnswer !== null) return;
    try {
      const res = await axios.post("http://localhost:5001/api/lifeline/fifty-fifty", {
        questionId: questions[currentIndex].id,
      });
      setEliminatedOptions(res.data.eliminatedIndices);
      setLifelines((p) => ({ ...p, fiftyFifty: p.fiftyFifty - 1 }));
      setLifelinesUsed((p) => p + 1);
    } catch (e) { console.error(e); }
  };

  const useHint = async () => {
    if (lifelines.hint <= 0 || selectedAnswer !== null) return;
    try {
      const res = await axios.post("http://localhost:5001/api/lifeline/hint", {
        questionId: questions[currentIndex].id,
      });
      setHintText(res.data.hint);
      setShowHint(true);
      setLifelines((p) => ({ ...p, hint: p.hint - 1 }));
      setLifelinesUsed((p) => p + 1);
    } catch (e) { console.error(e); }
  };

  const useExtraTime = () => {
    if (lifelines.extraTime <= 0 || selectedAnswer !== null) return;
    setTimer((p) => p + 15);
    setLifelines((p) => ({ ...p, extraTime: p.extraTime - 1 }));
    setLifelinesUsed((p) => p + 1);
  };

  const useSkip = () => {
    if (lifelines.skip <= 0 || selectedAnswer !== null) return;
    setLifelines((p) => ({ ...p, skip: p.skip - 1 }));
    setLifelinesUsed((p) => p + 1);
    setAnswers((prev) => [...prev, {
      questionId: questions[currentIndex].id, question: questions[currentIndex].question,
      selected: -1, correct: null, isCorrect: false, timedOut: false, skipped: true,
    }]);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((p) => p + 1);
      setSelectedAnswer(null); setAnswerResult(null);
      setShowExplanation(false); setTimer(timerMax);
      setIsTimerRunning(true); setEliminatedOptions([]);
      setShowHint(false); setHintText("");
    } else {
      nextQuestion();
    }
  };

  if (loading) return (
    <div className="quiz-loading"><div className="loader" /><p>Loading your quiz...</p></div>
  );
  if (questions.length === 0) return (
    <div className="quiz-loading">
      <p>No questions found for these filters.</p>
      <button className="back-btn" onClick={() => navigate("/")}><FiArrowLeft /> Go Home</button>
    </div>
  );

  const currentQ = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const timerColor = mode === "practice" ? "var(--primary)" :
    timer > 20 ? "var(--success)" : timer > 10 ? "var(--warning)" : "var(--danger)";
  const timerPercent = mode === "practice" ? 100 : (timer / timerMax) * 100;

  return (
    <div className="quiz">
      {/* Header */}
      <div className="quiz-header">
        <button className="quit-btn" onClick={() => navigate("/")}>
          <FiArrowLeft /> Quit
        </button>
        <div className="quiz-info">
          <span className="quiz-category">{currentQ.category}</span>
          <span className="quiz-counter"><FiHash />{currentIndex + 1}/{questions.length}</span>
        </div>
        <div className="header-right">
          <div className="quiz-xp"><FiStar /> {totalXP} XP</div>
          <div className="quiz-score">Score: <span>{score}</span></div>
        </div>
      </div>

      {/* Progress */}
      <div className="progress-track">
        <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
      </div>

      {/* Streak Banner */}
      <AnimatePresence>
        {streak >= 3 && (
          <motion.div className="streak-banner"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}>
            <span className={`streak-fire ${showStreakAnim ? "animate" : ""}`}>🔥</span>
            <span>{streak} Streak!</span>
            <span className="streak-multi">×{getMultiplier()}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP Popup */}
      <AnimatePresence>
        {xpPopup && (
          <motion.div className="xp-popup"
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}>
            +{xpPopup.amount} XP {xpPopup.multiplier > 1 && `(×${xpPopup.multiplier})`}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timer + Lifelines Row */}
      <div className="timer-lifeline-row">
        {/* Lifelines */}
        <div className="lifelines">
          <button className={`lifeline-btn ${lifelines.fiftyFifty <= 0 ? "used" : ""}`}
            onClick={useFiftyFifty} disabled={lifelines.fiftyFifty <= 0 || selectedAnswer !== null}
            title="50:50 - Remove 2 wrong answers">
            <span className="ll-icon">½</span>
            <span className="ll-label">50:50</span>
            {lifelines.fiftyFifty > 0 && <span className="ll-count">{lifelines.fiftyFifty}</span>}
          </button>
          <button className={`lifeline-btn ${lifelines.hint <= 0 ? "used" : ""}`}
            onClick={useHint} disabled={lifelines.hint <= 0 || selectedAnswer !== null}
            title="Get a hint">
            <span className="ll-icon"><FiEye /></span>
            <span className="ll-label">Hint</span>
            {lifelines.hint > 0 && <span className="ll-count">{lifelines.hint}</span>}
          </button>
          <button className={`lifeline-btn ${lifelines.extraTime <= 0 ? "used" : ""}`}
            onClick={useExtraTime} disabled={lifelines.extraTime <= 0 || selectedAnswer !== null || mode === "practice"}
            title="Add 15 seconds">
            <span className="ll-icon"><FiClock /></span>
            <span className="ll-label">+15s</span>
            {lifelines.extraTime > 0 && <span className="ll-count">{lifelines.extraTime}</span>}
          </button>
          <button className={`lifeline-btn ${lifelines.skip <= 0 ? "used" : ""}`}
            onClick={useSkip} disabled={lifelines.skip <= 0 || selectedAnswer !== null}
            title="Skip this question">
            <span className="ll-icon"><FiSkipForward /></span>
            <span className="ll-label">Skip</span>
            {lifelines.skip > 0 && <span className="ll-count">{lifelines.skip}</span>}
          </button>
        </div>

        {/* Timer */}
        {mode !== "practice" && (
          <div className="timer-ring">
            <svg viewBox="0 0 36 36" className="timer-svg">
              <path className="timer-bg" d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="timer-fill" strokeDasharray={`${timerPercent}, 100`} style={{ stroke: timerColor }}
                d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <div className="timer-text" style={{ color: timerColor }}>
              <span>{timer}s</span>
            </div>
          </div>
        )}
      </div>

      {/* Hint Display */}
      <AnimatePresence>
        {showHint && hintText && (
          <motion.div className="hint-box"
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}>
            <FiEye /> <span>{hintText}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentIndex} className="question-card"
          initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.35 }}>
          <div className="question-top-row">
            <span className={`diff-badge ${currentQ.difficulty}`}>{currentQ.difficulty}</span>
            {currentQ.difficulty === "easy" && <span className="xp-tag">+50 XP</span>}
            {currentQ.difficulty === "medium" && <span className="xp-tag">+100 XP</span>}
            {currentQ.difficulty === "hard" && <span className="xp-tag">+150 XP</span>}
          </div>
          <h2 className="question-text">{currentQ.question}</h2>

          <div className="options-grid">
            {currentQ.options.map((option, idx) => {
              const isEliminated = eliminatedOptions.includes(idx);
              if (isEliminated && selectedAnswer === null) return (
                <div key={idx} className="option-btn eliminated">
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="option-text eliminated-text">—</span>
                </div>
              );

              let optionClass = "option-btn";
              if (selectedAnswer !== null && answerResult) {
                if (idx === answerResult.correctAnswer) optionClass += " correct";
                else if (idx === selectedAnswer && !answerResult.isCorrect) optionClass += " wrong";
                else optionClass += " disabled";
              }

              return (
                <motion.button key={idx} className={optionClass}
                  onClick={() => handleAnswer(idx)} disabled={selectedAnswer !== null}
                  whileHover={selectedAnswer === null ? { scale: 1.01, x: 4 } : {}}
                  whileTap={selectedAnswer === null ? { scale: 0.99 } : {}}>
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="option-text">{option}</span>
                  {selectedAnswer !== null && answerResult && idx === answerResult.correctAnswer && (
                    <FiCheckCircle className="option-icon correct-icon" />
                  )}
                  {selectedAnswer !== null && answerResult && idx === selectedAnswer && !answerResult.isCorrect && (
                    <FiXCircle className="option-icon wrong-icon" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {showExplanation && answerResult && (
              <motion.div className={`explanation-box ${answerResult.isCorrect ? "correct" : "wrong"}`}
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}>
                <div className="explanation-header">
                  {answerResult.isCorrect ? (<><FiCheckCircle /> Correct! 🎉</>) : (<><FiXCircle /> Incorrect</>)}
                </div>
                <p className="explanation-text"><FiInfo /> {answerResult.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next */}
          {(selectedAnswer !== null || (answerResult && !answerResult.isCorrect)) && (
            <motion.button className="next-btn" onClick={nextQuestion}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {currentIndex + 1 < questions.length ? (<>Next Question <FiChevronRight /></>) : (<>View Results <FiChevronRight /></>)}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Quiz;
