import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiHome, FiAward, FiTrendingUp, FiSearch,
  FiChevronUp, FiChevronDown,
} from "react-icons/fi";
import axios from "axios";
import "./Leaderboard.css";

const Leaderboard = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("score");
  const [sortDir, setSortDir] = useState("desc");
  const [searchTerm, setSearchTerm] = useState("");
  const playerName = localStorage.getItem("quizPlayerName") || "";

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/leaderboard");
      setEntries(Array.isArray(res.data.leaderboard) ? res.data.leaderboard : []);
    } catch (e) {
      console.error(e);
      setEntries([]);
    }
    setLoading(false);
  };

  const sorted = (entries || [])
    .filter((e) => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const valA = a[sortField], valB = b[sortField];
      if (sortDir === "asc") return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? <FiChevronUp className="sort-icon" /> : <FiChevronDown className="sort-icon" />;
  };

  const getMedal = (idx) => {
    if (idx === 0) return "🥇";
    if (idx === 1) return "🥈";
    if (idx === 2) return "🥉";
    return `#${idx + 1}`;
  };

  return (
    <div className="leaderboard-page">
      {/* Header */}
      <motion.div className="lb-header"
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="lb-header-left">
          <motion.button className="lb-home-btn" onClick={() => navigate("/")}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <FiHome /> Home
          </motion.button>
        </div>
        <div className="lb-header-center">
          <FiAward className="lb-icon" />
          <h1>Leaderboard</h1>
        </div>
        <div className="lb-header-right" />
      </motion.div>

      {/* Search */}
      <motion.div className="lb-search-wrap"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <FiSearch className="search-icon" />
        <input type="text" placeholder="Search players..." className="lb-search"
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </motion.div>

      {/* Table */}
      <motion.div className="lb-table-wrap"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        {loading ? (
          <div className="lb-loading">Loading...</div>
        ) : sorted.length === 0 ? (
          <div className="lb-empty">No entries found.</div>
        ) : (
          <table className="lb-table">
            <thead>
              <tr>
                <th className="th-rank">Rank</th>
                <th className="th-name" onClick={() => toggleSort("name")}>
                  Player <SortIcon field="name" />
                </th>
                <th className="th-score" onClick={() => toggleSort("score")}>
                  Score <SortIcon field="score" />
                </th>
                <th className="th-xp" onClick={() => toggleSort("xp")}>
                  XP <SortIcon field="xp" />
                </th>
                <th className="th-cat">Category</th>
                <th className="th-date" onClick={() => toggleSort("date")}>
                  Date <SortIcon field="date" />
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((entry, idx) => {
                const isPlayer = entry.name === playerName;
                return (
                  <motion.tr key={idx}
                    className={`lb-row ${isPlayer ? "highlight" : ""} ${idx < 3 ? "top3" : ""}`}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + idx * 0.04 }}>
                    <td className="td-rank">
                      <span className={`rank-badge rank-${idx < 3 ? idx + 1 : "other"}`}>
                        {getMedal(idx)}
                      </span>
                    </td>
                    <td className="td-name">
                      {entry.name} {isPlayer && <span className="you-tag">You</span>}
                    </td>
                    <td className="td-score">{entry.score}%</td>
                    <td className="td-xp"><FiTrendingUp /> {entry.xp || 0}</td>
                    <td className="td-cat">{entry.category || "All"}</td>
                    <td className="td-date">
                      {entry.date ? new Date(entry.date).toLocaleDateString() : "-"}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Stats Bar */}
      <motion.div className="lb-stats-bar"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <span>Total Players: <strong>{entries.length}</strong></span>
        {entries.length > 0 && (
          <span>Top Score: <strong>{Math.max(...entries.map((e) => e.score))}%</strong></span>
        )}
      </motion.div>
    </div>
  );
};

export default Leaderboard;
