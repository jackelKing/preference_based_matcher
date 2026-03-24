import { useState, useEffect } from "react";
const API = "http://localhost:8000";
const styles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0d0d0f; color: #e8e4dc; font-family: sans-serif; min-height: 100vh; }
  .app { min-height: 100vh; display: flex; flex-direction: column; }
  .hero { padding: 60px 24px 40px; text-align: center; background: #12121a; border-bottom: 1px solid #1e1e2a; }
  .hero-tag { display: inline-block; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #9b7efc; background: #1a1030; border: 1px solid #2e1f60; padding: 4px 14px; border-radius: 20px; margin-bottom: 20px; }
  .hero h1 { font-size: clamp(2rem,6vw,3.4rem); line-height: 1.1; color: #f0ece3; margin-bottom: 12px; }
  .hero h1 em { font-style: italic; color: #b89dff; }
  .hero p { color: #807a6e; font-size: 15px; max-width: 420px; margin: 0 auto; line-height: 1.6; }
  .progress-bar { height: 3px; background: #1a1a24; }
  .progress-fill { height: 100%; background: linear-gradient(90deg,#7c5cfc,#b89dff); transition: width .4s ease; }
  .progress-label { text-align: center; padding: 10px; font-size: 12px; color: #504a40; letter-spacing: 1px; }
  .form-container { flex: 1; max-width: 680px; margin: 0 auto; width: 100%; padding: 40px 24px 80px; }
  .question-card { background: #13131b; border: 1px solid #1e1e2e; border-radius: 16px; padding: 32px; margin-bottom: 16px; transition: border-color .2s; }
  .question-card:focus-within { border-color: #4a3a9a; }
  .q-number { font-size: 11px; color: #4a4560; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10px; }
  .q-label { font-size: 16px; color: #d4cfc6; margin-bottom: 16px; line-height: 1.5; }
  .q-input { width: 100%; background: #0d0d14; border: 1px solid #252535; border-radius: 10px; padding: 14px 16px; color: #e8e4dc; font-size: 14px; outline: none; transition: border-color .2s; resize: none; line-height: 1.6; font-family: sans-serif; }
  .q-input::placeholder { color: #3a3550; }
  .q-input:focus { border-color: #5a4aaa; }
  .submit-btn { width: 100%; padding: 18px; background: #7c5cfc; border: none; border-radius: 12px; color: #fff; font-size: 15px; font-weight: 500; cursor: pointer; transition: background .2s; margin-top: 8px; }
  .submit-btn:hover:not(:disabled) { background: #9070ff; }
  .submit-btn:disabled { background: #2a2040; color: #5a5070; cursor: not-allowed; }
  .loading { text-align: center; padding: 80px 24px; }
  .spinner { width: 40px; height: 40px; border: 2px solid #1e1e2e; border-top-color: #7c5cfc; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 20px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loading p { color: #504a40; font-size: 14px; }
  .results { max-width: 680px; margin: 0 auto; padding: 40px 24px 80px; }
  .results-header { margin-bottom: 32px; }
  .results-header h2 { font-size: 2rem; color: #f0ece3; margin-bottom: 6px; }
  .results-header p { color: #504a40; font-size: 14px; }
  .match-card { background: #13131b; border: 1px solid #1e1e2e; border-radius: 16px; padding: 28px; margin-bottom: 16px; position: relative; overflow: hidden; animation: slideUp .4s ease both; }
  .match-card:nth-child(1){ animation-delay:.05s; }
  .match-card:nth-child(2){ animation-delay:.15s; }
  .match-card:nth-child(3){ animation-delay:.25s; }
  @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  .match-card.top { border-color: #3a2a7a; }
  .match-card.top::before { content:""; position:absolute; top:0; left:0; right:0; height:2px; background:linear-gradient(90deg,#7c5cfc,#b89dff); }
  .match-rank { font-size: 11px; color: #5a5070; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 12px; }
  .match-rank.gold { color: #c9a84c; }
  .match-header { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
  .avatar { width:52px; height:52px; border-radius:50%; background:linear-gradient(135deg,#2a1a60,#4a2a90); display:flex; align-items:center; justify-content:center; font-size:20px; color:#b89dff; flex-shrink:0; }
  .match-name { font-size: 1.3rem; color: #f0ece3; }
  .match-age { font-size: 13px; color: #504a40; margin-top: 2px; }
  .score-pill { margin-left:auto; background:#1a1030; border:1px solid #2e1f60; border-radius:20px; padding:6px 14px; text-align:center; }
  .score-num { font-size: 1.4rem; color: #9b7efc; line-height: 1; }
  .score-label { font-size: 10px; color: #4a4060; letter-spacing: 1px; text-transform: uppercase; }
  .match-answers { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:18px; }
  .answer-item { background:#0d0d14; border-radius:8px; padding:10px 12px; }
  .answer-key { font-size:10px; color:#4a4560; letter-spacing:1px; text-transform:uppercase; margin-bottom:3px; }
  .answer-val { font-size:13px; color:#a09890; line-height:1.4; }
  .why-label { font-size:11px; color:#5a5070; letter-spacing:1.5px; text-transform:uppercase; margin-bottom:8px; }
  .why-text { font-size:13px; color:#7a8a6a; line-height:1.7; background:#0d120d; border-left:2px solid #2a4a2a; padding:12px 14px; border-radius:0 8px 8px 0; }
  .reset-btn { display:block; margin:32px auto 0; padding:14px 36px; background:transparent; border:1px solid #2e2a40; border-radius:10px; color:#7a6a90; font-size:14px; cursor:pointer; }
  .reset-btn:hover { border-color:#5a4a80; color:#b89dff; }
  .err { text-align:center; padding:60px 24px; color:#c06060; font-size:14px; }
`;
export default function App() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("form");
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`${API}/questions`)
      .then(r => r.json())
      .then(d => setQuestions(d.questions))
      .catch(() => setError("Cannot reach backend. Make sure it is running on port 8000."));
  }, []);
  const filled = questions.filter(q => (answers[q.id] || "").trim().length > 0).length;
  const pct = questions.length ? Math.round((filled / questions.length) * 100) : 0;
  const handleSubmit = async () => {
    setPhase("loading");
    try {
      const res = await fetch(`${API}/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers })
      });
      const data = await res.json();
      setMatches(data.matches);
      setPhase("results");
    } catch {
      setError("Match failed. Is the backend running?");
      setPhase("form");
    }
  };
  const initials = name => name.split(" ").map(w => w[0]).join("").toUpperCase();
  const rankLabel = i => i === 0 ? "Best match" : i === 1 ? "Second match" : "Third match";
  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="hero">
          <div className="hero-tag">RAG · Semantic Matching</div>
          <h1>Find your <em>perfect</em> match</h1>
          <p>Answer 10 questions and let AI find the most compatible profiles.</p>
        </div>
        {phase === "form" && (
          <>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="progress-label">{filled} of {questions.length} answered</div>
            <div className="form-container">
              {error && <div className="err">{error}</div>}
              {questions.map((q, i) => (
                <div className="question-card" key={q.id}>
                  <div className="q-number">Question {String(i+1).padStart(2,"0")}</div>
                  <div className="q-label">{q.label}</div>
                  <textarea
                    className="q-input"
                    rows={2}
                    placeholder={q.placeholder}
                    value={answers[q.id] || ""}
                    onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
                  />
                </div>
              ))}
              <button className="submit-btn" disabled={filled < 3} onClick={handleSubmit}>
                {filled < 3 ? "Answer at least 3 questions to match" : "Find my matches →"}
              </button>
            </div>
          </>
        )}
        {phase === "loading" && (
          <div className="loading">
            <div className="spinner" />
            <p>Embedding your answers and searching profiles...</p>
          </div>
        )}
        {phase === "results" && (
          <div className="results">
            <div className="results-header">
              <h2>Your top matches</h2>
              <p>Ranked by semantic similarity to your answers</p>
            </div>
            {matches.map((m, i) => (
              <div className={`match-card ${i === 0 ? "top" : ""}`} key={m.profile.id}>
                <div className={`match-rank ${i === 0 ? "gold" : ""}`}>{rankLabel(i)}</div>
                <div className="match-header">
                  <div className="avatar">{initials(m.profile.name)}</div>
                  <div>
                    <div className="match-name">{m.profile.name}</div>
                    <div className="match-age">Age {m.profile.age}</div>
                  </div>
                  <div className="score-pill">
                    <div className="score-num">{m.score}%</div>
                    <div className="score-label">match</div>
                  </div>
                </div>
                <div className="match-answers">
                  {["personality","interests","lifestyle","values"].map(k => (
                    <div className="answer-item" key={k}>
                      <div className="answer-key">{k.replace("_"," ")}</div>
                      <div className="answer-val">{m.profile.answers[k]}</div>
                    </div>
                  ))}
                </div>
                <div className="why-label">Why you match</div>
                <div className="why-text">{m.explanation}</div>
              </div>
            ))}
            <button className="reset-btn" onClick={() => { setPhase("form"); setMatches([]); setAnswers({}); }}>
              ← Start over
            </button>
          </div>
        )}
      </div>
    </>
  );
}