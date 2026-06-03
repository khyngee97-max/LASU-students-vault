import { useState, useEffect, useRef } from "react";

const DEPARTMENTS = [
  "Accounting", "Architecture", "Banking & Finance", "Biochemistry",
  "Biology", "Business Administration", "Chemical Engineering",
  "Chemistry", "Civil Engineering", "Computer Science",
  "Economics", "Education", "Electrical Engineering",
  "English", "Environmental Science", "Estate Management",
  "Fine & Applied Arts", "Geography", "History",
  "Industrial Relations", "Law", "Mass Communication",
  "Mathematics", "Mechanical Engineering", "Medicine",
  "Microbiology", "Nursing", "Philosophy", "Physics",
  "Political Science", "Psychology", "Public Administration",
  "Sociology", "Statistics", "Urban & Regional Planning"
];

const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];
const LEVELS = ["100L", "200L", "300L", "400L", "500L"];
const SEMESTERS = ["First Semester", "Second Semester"];
const MODES = ["Full Time", "Part Time"];

const initialQuestions = [
  {
    id: 1, title: "GST 101 - Use of English",
    department: "Computer Science", year: "2026",
    level: "100L", semester: "First Semester", mode: "Full Time",
    type: "text", courseCode: "GST 101",
    content: "1. Define communication and explain its importance in academic settings.\n2. Distinguish between formal and informal writing with examples.\n3. Write a letter of application for a scholarship award.",
    uploader: "Anonymous", likes: 24, downloads: 87, verified: true
  },
  {
    id: 2, title: "CSC 201 - Data Structures",
    department: "Computer Science", year: "2025",
    level: "200L", semester: "Second Semester", mode: "Full Time",
    type: "text", courseCode: "CSC 201",
    content: "1. What is a stack? Explain with a real-life example.\n2. Write an algorithm to implement a queue using two stacks.\n3. Define binary search tree and explain insertion operation.",
    uploader: "TechStudent", likes: 41, downloads: 156, verified: true
  }
];

const initialRequests = [
  { id: 1, courseCode: "LAW 301", title: "Law of Contract", department: "Law", year: "2024", level: "300L", mode: "Full Time", requestedBy: "Anonymous", votes: 18, fulfilled: false, date: "2026-05-20" },
  { id: 2, courseCode: "ACC 202", title: "Intermediate Accounting", department: "Accounting", year: "2025", level: "200L", mode: "Part Time", requestedBy: "PartTimer", votes: 12, fulfilled: false, date: "2026-05-28" },
  { id: 3, courseCode: "ECO 101", title: "Principles of Economics", department: "Economics", year: "2024", level: "100L", mode: "Full Time", requestedBy: "FreshStudent", votes: 31, fulfilled: true, date: "2026-04-10" },
];

export default function LasuStudyVault() {
  const [screen, setScreen] = useState("home");
  const [questions, setQuestions] = useState(initialQuestions);
  const [filtered, setFiltered] = useState(initialQuestions);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ dept: "", year: "", level: "", semester: "", mode: "" });
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", dept: "", level: "", email: "", password: "" });
  const [uploadForm, setUploadForm] = useState({
    title: "", courseCode: "", department: "", year: "", level: "",
    semester: "", mode: "", type: "text", content: "", image: null
  });
  const [uploadStep, setUploadStep] = useState(1);
  const [toast, setToast] = useState(null);
  const [liked, setLiked] = useState([]);
  const fileRef = useRef();
  const [requests, setRequests] = useState(initialRequests);
  const [votedRequests, setVotedRequests] = useState([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({ courseCode: "", title: "", department: "", year: "", level: "", mode: "", note: "" });
  const [requestFilter, setRequestFilter] = useState("all");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let res = questions;
    if (search) res = res.filter(q =>
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      q.courseCode.toLowerCase().includes(search.toLowerCase()) ||
      q.department.toLowerCase().includes(search.toLowerCase())
    );
    if (filters.dept) res = res.filter(q => q.department === filters.dept);
    if (filters.year) res = res.filter(q => q.year === filters.year);
    if (filters.level) res = res.filter(q => q.level === filters.level);
    if (filters.semester) res = res.filter(q => q.semester === filters.semester);
    if (filters.mode) res = res.filter(q => q.mode === filters.mode);
    setFiltered(res);
  }, [search, filters, questions]);

  const handleUpload = () => {
    if (!uploadForm.title || !uploadForm.courseCode || !uploadForm.department) {
      showToast("Fill all required fields", "error"); return;
    }
    if (uploadForm.type === "text" && !uploadForm.content) {
      showToast("Add your questions content", "error"); return;
    }
    const newQ = {
      id: Date.now(),
      ...uploadForm,
      uploader: user ? user.name : "Anonymous",
      likes: 0, downloads: 0, verified: false,
      imageUrl: uploadForm.image ? URL.createObjectURL(uploadForm.image) : null
    };
    setQuestions(prev => [newQ, ...prev]);
    setUploadForm({ title: "", courseCode: "", department: "", year: "", level: "", semester: "", mode: "", type: "text", content: "", image: null });
    setUploadStep(1);
    showToast("Past question uploaded successfully! 🎉");
    setScreen("browse");
  };

  const handleLike = (id) => {
    if (liked.includes(id)) return;
    setLiked(prev => [...prev, id]);
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, likes: q.likes + 1 } : q));
  };

  const handleVoteRequest = (id) => {
    if (votedRequests.includes(id)) return;
    setVotedRequests(prev => [...prev, id]);
    setRequests(prev => prev.map(r => r.id === id ? { ...r, votes: r.votes + 1 } : r));
    showToast("Vote added! Someone will upload this soon 🙏");
  };

  const handleSubmitRequest = () => {
    if (!requestForm.courseCode || !requestForm.title || !requestForm.department) {
      showToast("Fill required fields *", "error"); return;
    }
    const newReq = {
      id: Date.now(),
      ...requestForm,
      requestedBy: user ? user.name : "Anonymous",
      votes: 1,
      fulfilled: false,
      date: new Date().toISOString().slice(0, 10)
    };
    setRequests(prev => [newReq, ...prev]);
    setRequestForm({ courseCode: "", title: "", department: "", year: "", level: "", mode: "", note: "" });
    setShowRequestForm(false);
    showToast("Request submitted! 🎉 Students will see this.");
  };

  const handleAuth = () => {
    if (authMode === "signup" && (!authForm.name || !authForm.dept)) {
      showToast("Fill all fields", "error"); return;
    }
    setUser({ name: authForm.name || "Student", dept: authForm.dept, level: authForm.level });
    setShowAuth(false);
    showToast(`Welcome${authForm.name ? ", " + authForm.name : ""}! 👋`);
  };

  const stats = {
    total: questions.length,
    depts: [...new Set(questions.map(q => q.department))].length,
    uploads: questions.filter(q => q.uploader !== "Anonymous").length
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", fontFamily: "'Sora', sans-serif", color: "#e8e8f0", position: "relative", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "60vw", height: "60vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,200,120,0.07) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "-20%", right: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,120,255,0.06) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      </div>

      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 999, background: toast.type === "error" ? "#ff4444" : "#00c878", color: "#fff", padding: "12px 20px", borderRadius: 12, fontWeight: 600, fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", animation: "slideIn 0.3s ease" }}>
          {toast.msg}
        </div>
      )}

      {showAuth && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#13131f", border: "1px solid #2a2a3f", borderRadius: 20, padding: 32, width: "100%", maxWidth: 400 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{authMode === "login" ? "Welcome Back" : "Join StudyVault"}</h2>
              <button onClick={() => setShowAuth(false)} style={{ background: "none", border: "none", color: "#888", fontSize: 22, cursor: "pointer" }}>×</button>
            </div>
            {authMode === "signup" && (
              <>
                <input placeholder="Full Name *" value={authForm.name} onChange={e => setAuthForm(p => ({ ...p, name: e.target.value }))} style={inputStyle} />
                <select value={authForm.dept} onChange={e => setAuthForm(p => ({ ...p, dept: e.target.value }))} style={inputStyle}>
                  <option value="">Select Department *</option>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
                <select value={authForm.level} onChange={e => setAuthForm(p => ({ ...p, level: e.target.value }))} style={inputStyle}>
                  <option value="">Select Level</option>
                  {LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </>
            )}
            <input placeholder="Email" type="email" value={authForm.email} onChange={e => setAuthForm(p => ({ ...p, email: e.target.value }))} style={inputStyle} />
            <input placeholder="Password" type="password" value={authForm.password} onChange={e => setAuthForm(p => ({ ...p, password: e.target.value }))} style={inputStyle} />
            <button onClick={handleAuth} style={primaryBtn}>{authMode === "login" ? "Login" : "Create Account"}</button>
            <p style={{ textAlign: "center", marginTop: 16, color: "#888", fontSize: 14 }}>
              {authMode === "login" ? "New here? " : "Already have an account? "}
              <span onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")} style={{ color: "#00c878", cursor: "pointer", fontWeight: 600 }}>
                {authMode === "login" ? "Sign up" : "Login"}
              </span>
            </p>
            <p style={{ textAlign: "center", marginTop: 8, color: "#555", fontSize: 13 }}>
              Or <span onClick={() => { setShowAuth(false); showToast("Continuing as guest 👋"); }} style={{ color: "#888", cursor: "pointer", textDecoration: "underline" }}>continue as guest</span>
            </p>
          </div>
        </div>
      )}

      <nav style={{ position: "relative", zIndex: 10, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(12px)", background: "rgba(10,10,15,0.8)" }}>
        <div onClick={() => setScreen("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #00c878, #0088ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📚</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.5px" }}>StudyVault</div>
            <div style={{ fontSize: 10, color: "#00c878", fontFamily: "'Space Mono', monospace", letterSpacing: 1 }}>LASU</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <NavBtn active={screen === "browse"} onClick={() => setScreen("browse")}>Browse</NavBtn>
          <NavBtn active={screen === "request"} onClick={() => setScreen("request")}>Requests</NavBtn>
          <NavBtn active={screen === "upload"} onClick={() => setScreen("upload")}>Upload</NavBtn>
          {user ? (
            <div onClick={() => setScreen("profile")} style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #00c878, #0088ff)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              {user.name[0].toUpperCase()}
            </div>
          ) : (
            <button onClick={() => { setShowAuth(true); setAuthMode("login"); }} style={{ ...primaryBtn, padding: "8px 16px", fontSize: 13, margin: 0 }}>Login</button>
          )}
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 5 }}>

        {screen === "home" && (
          <div>
            <div style={{ textAlign: "center", padding: "80px 24px 60px" }}>
              <div style={{ display: "inline-block", background: "rgba(0,200,120,0.1)", border: "1px solid rgba(0,200,120,0.3)", borderRadius: 100, padding: "6px 16px", fontSize: 12, fontWeight: 600, color: "#00c878", letterSpacing: 1, marginBottom: 24, fontFamily: "'Space Mono', monospace" }}>LASU STUDENTS ONLY 🎓</div>
              <h1 style={{ fontSize: "clamp(36px, 8vw, 72px)", fontWeight: 800, margin: "0 0 20px", lineHeight: 1.1, letterSpacing: "-2px" }}>
                Your LASU<br />
                <span style={{ background: "linear-gradient(135deg, #00c878, #0088ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Study Companion</span>
              </h1>
              <p style={{ fontSize: 18, color: "#888", maxWidth: 480, margin: "0 auto 40px", lineHeight: 1.7 }}>Past questions. Uploaded by students, for students. Access 5 years of exam history across all departments.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => setScreen("browse")} style={primaryBtn}>Browse Questions →</button>
                <button onClick={() => setScreen("upload")} style={{ ...primaryBtn, background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#e8e8f0" }}>Upload PQ ↑</button>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 16, padding: "0 24px 60px", flexWrap: "wrap" }}>
              {[{ n: stats.total, label: "Past Questions" }, { n: stats.depts, label: "Departments" }, { n: "7", label: "Years Covered" }, { n: "2", label: "Study Modes" }].map(s => (
                <div key={s.label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "20px 32px", textAlign: "center" }}>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#00c878" }}>{s.n}</div>
                  <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, padding: "0 24px 80px", maxWidth: 900, margin: "0 auto" }}>
              {[
                { icon: "🔍", title: "Smart Search", desc: "Find questions by course code, department, or year instantly" },
                { icon: "📸", title: "Image & Text", desc: "Upload scanned papers or type questions directly" },
                { icon: "👥", title: "Community", desc: "Students helping students — the real Lagos spirit" },
                { icon: "🕐", title: "Full & Part Time", desc: "Questions organized for both study modes" }
              ].map(f => (
                <div key={f.title} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>{f.icon}</div>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>{f.title}</div>
                  <div style={{ fontSize: 14, color: "#666", lineHeight: 1.6 }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === "browse" && (
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px" }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>Browse Past Questions</h2>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 18 }}>🔍</span>
              <input placeholder="Search by course, code, or department..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 48, marginBottom: 0 }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 24 }}>
              <select value={filters.dept} onChange={e => setFilters(p => ({ ...p, dept: e.target.value }))} style={{ ...inputStyle, marginBottom: 0, fontSize: 13 }}>
                <option value="">All Departments</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
              <select value={filters.year} onChange={e => setFilters(p => ({ ...p, year: e.target.value }))} style={{ ...inputStyle, marginBottom: 0, fontSize: 13 }}>
                <option value="">All Years</option>
                {YEARS.map(y => <option key={y}>{y}</option>)}
              </select>
              <select value={filters.level} onChange={e => setFilters(p => ({ ...p, level: e.target.value }))} style={{ ...inputStyle, marginBottom: 0, fontSize: 13 }}>
                <option value="">All Levels</option>
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
              <select value={filters.mode} onChange={e => setFilters(p => ({ ...p, mode: e.target.value }))} style={{ ...inputStyle, marginBottom: 0, fontSize: 13 }}>
                <option value="">Full & Part Time</option>
                {MODES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>{filtered.length} result{filtered.length !== 1 ? "s" : ""} found</div>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No questions found</div>
                <div style={{ color: "#666", marginBottom: 24 }}>Be the first to upload for this course!</div>
                <button onClick={() => setScreen("upload")} style={primaryBtn}>Upload Now</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filtered.map(q => (
                  <div key={q.id} onClick={() => { setSelected(q); setScreen("view"); }} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                        <Tag color="#00c878">{q.courseCode}</Tag>
                        <Tag color="#0088ff">{q.year}</Tag>
                        <Tag color="#8855ff">{q.level}</Tag>
                        <Tag color={q.mode === "Part Time" ? "#ff8800" : "#444"}>{q.mode}</Tag>
                        {q.verified && <Tag color="#00c878">✓ Verified</Tag>}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{q.title}</div>
                      <div style={{ fontSize: 13, color: "#666" }}>{q.department} • {q.semester}</div>
                    </div>
                    <div style={{ textAlign: "right", marginLeft: 16, flexShrink: 0 }}>
                      <div style={{ fontSize: 12, color: "#555" }}>❤️ {q.likes}</div>
                      <div style={{ fontSize: 12, color: "#555" }}>⬇️ {q.downloads}</div>
                      <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>{q.type === "image" ? "📸" : "📝"}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {screen === "view" && selected && (
          <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 20px" }}>
            <button onClick={() => setScreen("browse")} style={{ background: "none", border: "none", color: "#00c878", cursor: "pointer", fontSize: 14, marginBottom: 20, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>← Back to Browse</button>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, overflow: "hidden" }}>
              <div style={{ padding: "24px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                  <Tag color="#00c878">{selected.courseCode}</Tag>
                  <Tag color="#0088ff">{selected.year}</Tag>
                  <Tag color="#8855ff">{selected.level}</Tag>
                  <Tag color={selected.mode === "Part Time" ? "#ff8800" : "#444"}>{selected.mode}</Tag>
                  {selected.verified && <Tag color="#00c878">✓ Verified</Tag>}
                </div>
                <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>{selected.title}</h2>
                <div style={{ color: "#666", fontSize: 13 }}>{selected.department} • {selected.semester} • Uploaded by {selected.uploader}</div>
              </div>
              <div style={{ padding: 24 }}>
                {selected.type === "image" && selected.imageUrl ? (
                  <img src={selected.imageUrl} alt="Past Question" style={{ width: "100%", borderRadius: 12, marginBottom: 16 }} />
                ) : (
                  <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: 20, fontFamily: "'Space Mono', monospace", fontSize: 14, lineHeight: 1.8, whiteSpace: "pre-wrap", color: "#c8c8d8" }}>{selected.content}</div>
                )}
                <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                  <button onClick={() => handleLike(selected.id)} style={{ ...primaryBtn, background: liked.includes(selected.id) ? "rgba(0,200,120,0.2)" : "rgba(255,255,255,0.06)", color: liked.includes(selected.id) ? "#00c878" : "#888", border: `1px solid ${liked.includes(selected.id) ? "#00c878" : "rgba(255,255,255,0.1)"}`, flex: 1, margin: 0 }}>
                    ❤️ {questions.find(q => q.id === selected.id)?.likes || 0} Helpful
                  </button>
                  <button onClick={() => { setQuestions(prev => prev.map(q => q.id === selected.id ? { ...q, downloads: q.downloads + 1 } : q)); showToast("Saved to device! 📥"); }} style={{ ...primaryBtn, flex: 1, margin: 0 }}>⬇️ Download</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {screen === "upload" && (
          <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px" }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Upload Past Question</h2>
            <p style={{ color: "#666", marginBottom: 32, fontSize: 14 }}>Help your fellow LASU students. Upload what you have. 🙏</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 32 }}>
              {["Details", "Content", "Submit"].map((s, i) => (
                <div key={s} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ height: 4, borderRadius: 2, background: uploadStep > i ? "#00c878" : "rgba(255,255,255,0.1)", marginBottom: 8, transition: "all 0.3s" }} />
                  <div style={{ fontSize: 11, color: uploadStep > i ? "#00c878" : "#555", fontWeight: 600 }}>{s}</div>
                </div>
              ))}
            </div>

            {uploadStep === 1 && (
              <div>
                <label style={labelStyle}>Course Title *</label>
                <input placeholder="e.g. Introduction to Computer Science" value={uploadForm.title} onChange={e => setUploadForm(p => ({ ...p, title: e.target.value }))} style={inputStyle} />
                <label style={labelStyle}>Course Code *</label>
                <input placeholder="e.g. CSC 101" value={uploadForm.courseCode} onChange={e => setUploadForm(p => ({ ...p, courseCode: e.target.value }))} style={inputStyle} />
                <label style={labelStyle}>Department *</label>
                <select value={uploadForm.department} onChange={e => setUploadForm(p => ({ ...p, department: e.target.value }))} style={inputStyle}>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div><label style={labelStyle}>Year</label><select value={uploadForm.year} onChange={e => setUploadForm(p => ({ ...p, year: e.target.value }))} style={{ ...inputStyle }}><option value="">Select Year</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select></div>
                  <div><label style={labelStyle}>Level</label><select value={uploadForm.level} onChange={e => setUploadForm(p => ({ ...p, level: e.target.value }))} style={{ ...inputStyle }}><option value="">Select Level</option>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></div>
                  <div><label style={labelStyle}>Semester</label><select value={uploadForm.semester} onChange={e => setUploadForm(p => ({ ...p, semester: e.target.value }))} style={{ ...inputStyle }}><option value="">Select Semester</option>{SEMESTERS.map(s => <option key={s}>{s}</option>)}</select></div>
                  <div><label style={labelStyle}>Study Mode</label><select value={uploadForm.mode} onChange={e => setUploadForm(p => ({ ...p, mode: e.target.value }))} style={{ ...inputStyle }}><option value="">Select Mode</option>{MODES.map(m => <option key={m}>{m}</option>)}</select></div>
                </div>
                <button onClick={() => { if (!uploadForm.title || !uploadForm.courseCode || !uploadForm.department) { showToast("Fill required fields *", "error"); return; } setUploadStep(2); }} style={primaryBtn}>Next →</button>
              </div>
            )}

            {uploadStep === 2 && (
              <div>
                <label style={labelStyle}>Upload Type</label>
                <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                  {["text", "image"].map(t => (
                    <div key={t} onClick={() => setUploadForm(p => ({ ...p, type: t }))} style={{ flex: 1, padding: "14px", borderRadius: 12, border: `2px solid ${uploadForm.type === t ? "#00c878" : "rgba(255,255,255,0.1)"}`, cursor: "pointer", textAlign: "center", background: uploadForm.type === t ? "rgba(0,200,120,0.08)" : "transparent", transition: "all 0.2s" }}>
                      <div style={{ fontSize: 24 }}>{t === "text" ? "📝" : "📸"}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginTop: 6, textTransform: "capitalize" }}>{t}</div>
                    </div>
                  ))}
                </div>
                {uploadForm.type === "text" ? (
                  <><label style={labelStyle}>Paste Questions Here *</label><textarea placeholder="Type or paste the past questions here..." value={uploadForm.content} onChange={e => setUploadForm(p => ({ ...p, content: e.target.value }))} rows={10} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.7 }} /></>
                ) : (
                  <><label style={labelStyle}>Upload Image *</label>
                  <div onClick={() => fileRef.current?.click()} style={{ border: "2px dashed rgba(255,255,255,0.15)", borderRadius: 16, padding: "40px 20px", textAlign: "center", cursor: "pointer", marginBottom: 16, background: uploadForm.image ? "rgba(0,200,120,0.05)" : "transparent" }}>
                    {uploadForm.image ? <div><div style={{ fontSize: 32 }}>✅</div><div style={{ color: "#00c878", fontWeight: 600, marginTop: 8 }}>{uploadForm.image.name}</div></div> : <div><div style={{ fontSize: 40 }}>📸</div><div style={{ color: "#666", marginTop: 8 }}>Tap to upload image</div><div style={{ fontSize: 12, color: "#444", marginTop: 4 }}>JPG, PNG, PDF supported</div></div>}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*,.pdf" onChange={e => setUploadForm(p => ({ ...p, image: e.target.files[0] }))} style={{ display: "none" }} /></>
                )}
                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => setUploadStep(1)} style={{ ...primaryBtn, background: "rgba(255,255,255,0.06)", color: "#888", border: "1px solid rgba(255,255,255,0.1)", flex: 1, margin: 0 }}>← Back</button>
                  <button onClick={() => setUploadStep(3)} style={{ ...primaryBtn, flex: 2, margin: 0 }}>Preview →</button>
                </div>
              </div>
            )}

            {uploadStep === 3 && (
              <div>
                <div style={{ background: "rgba(0,200,120,0.06)", border: "1px solid rgba(0,200,120,0.2)", borderRadius: 16, padding: 20, marginBottom: 24 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>📋 Upload Summary</div>
                  {[["Course", uploadForm.title], ["Code", uploadForm.courseCode], ["Department", uploadForm.department], ["Year", uploadForm.year || "Not specified"], ["Level", uploadForm.level || "Not specified"], ["Mode", uploadForm.mode || "Not specified"], ["Type", uploadForm.type === "image" ? "📸 Image" : "📝 Text"], ["Uploader", user ? user.name : "Anonymous"]].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 14 }}>
                      <span style={{ color: "#666" }}>{k}</span><span style={{ fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>
                {!user && <div style={{ background: "rgba(255,136,0,0.08)", border: "1px solid rgba(255,136,0,0.2)", borderRadius: 12, padding: 16, marginBottom: 20, fontSize: 13, color: "#ff8800" }}>💡 You're uploading as Anonymous. <span onClick={() => { setShowAuth(true); setAuthMode("signup"); }} style={{ textDecoration: "underline", cursor: "pointer" }}>Create account</span> to get credit.</div>}
                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => setUploadStep(2)} style={{ ...primaryBtn, background: "rgba(255,255,255,0.06)", color: "#888", border: "1px solid rgba(255,255,255,0.1)", flex: 1, margin: 0 }}>← Edit</button>
                  <button onClick={handleUpload} style={{ ...primaryBtn, flex: 2, margin: 0 }}>🚀 Submit Upload</button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === "profile" && user && (
          <div style={{ maxWidth: 500, margin: "0 auto", padding: "40px 20px", textAlign: "center" }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #00c878, #0088ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, margin: "0 auto 16px" }}>{user.name[0].toUpperCase()}</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>{user.name}</h2>
            <div style={{ color: "#666", marginBottom: 8 }}>{user.dept} {user.level && `• ${user.level}`}</div>
            <div style={{ display: "inline-block", background: "rgba(0,200,120,0.1)", border: "1px solid rgba(0,200,120,0.3)", borderRadius: 100, padding: "4px 12px", fontSize: 12, color: "#00c878", marginBottom: 32 }}>LASU Student</div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setScreen("upload")} style={{ ...primaryBtn, flex: 1, margin: 0 }}>Upload PQ</button>
              <button onClick={() => { setUser(null); setScreen("home"); showToast("Logged out"); }} style={{ ...primaryBtn, flex: 1, margin: 0, background: "rgba(255,68,68,0.1)", color: "#ff4444", border: "1px solid rgba(255,68,68,0.2)" }}>Logout</button>
            </div>
          </div>
        )}

        {screen === "request" && (
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px" }}>
            {showRequestForm && (
              <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                <div style={{ background: "#13131f", border: "1px solid #2a2a3f", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>📋 Request a Past Question</h3>
                    <button onClick={() => setShowRequestForm(false)} style={{ background: "none", border: "none", color: "#888", fontSize: 24, cursor: "pointer" }}>×</button>
                  </div>
                  <label style={labelStyle}>Course Code *</label>
                  <input placeholder="e.g. BIO 202" value={requestForm.courseCode} onChange={e => setRequestForm(p => ({ ...p, courseCode: e.target.value }))} style={inputStyle} />
                  <label style={labelStyle}>Course Title *</label>
                  <input placeholder="e.g. Cell Biology" value={requestForm.title} onChange={e => setRequestForm(p => ({ ...p, title: e.target.value }))} style={inputStyle} />
                  <label style={labelStyle}>Department *</label>
                  <select value={requestForm.department} onChange={e => setRequestForm(p => ({ ...p, department: e.target.value }))} style={inputStyle}>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div><label style={labelStyle}>Year</label><select value={requestForm.year} onChange={e => setRequestForm(p => ({ ...p, year: e.target.value }))} style={{ ...inputStyle }}><option value="">Any Year</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select></div>
                    <div><label style={labelStyle}>Level</label><select value={requestForm.level} onChange={e => setRequestForm(p => ({ ...p, level: e.target.value }))} style={{ ...inputStyle }}><option value="">Any Level</option>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></div>
                  </div>
                  <label style={labelStyle}>Study Mode</label>
                  <select value={requestForm.mode} onChange={e => setRequestForm(p => ({ ...p, mode: e.target.value }))} style={inputStyle}>
                    <option value="">Any Mode</option>
                    {MODES.map(m => <option key={m}>{m}</option>)}
                  </select>
                  <label style={labelStyle}>Additional Note (optional)</label>
                  <textarea placeholder="e.g. Need 2023 version specifically..." value={requestForm.note} onChange={e => setRequestForm(p => ({ ...p, note: e.target.value }))} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                  <button onClick={handleSubmitRequest} style={primaryBtn}>🚀 Submit Request</button>
                </div>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 6px" }}>📋 Course Requests</h2>
                <p style={{ color: "#666", fontSize: 14, margin: 0 }}>Vote on requests or submit yours. Top voted ones get uploaded first! 🔥</p>
              </div>
              <button onClick={() => setShowRequestForm(true)} style={{ ...primaryBtn, width: "auto", margin: 0, padding: "12px 20px", fontSize: 14 }}>+ New Request</button>
            </div>
            <div style={{ display: "flex", gap: 8, margin: "20px 0" }}>
              {[["all", "All Requests"], ["open", "🔓 Open"], ["fulfilled", "✅ Fulfilled"]].map(([val, label]) => (
                <button key={val} onClick={() => setRequestFilter(val)} style={{ background: requestFilter === val ? "rgba(0,200,120,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${requestFilter === val ? "rgba(0,200,120,0.4)" : "rgba(255,255,255,0.08)"}`, color: requestFilter === val ? "#00c878" : "#888", borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Sora', sans-serif" }}>{label}</button>
              ))}
              <span style={{ marginLeft: "auto", fontSize: 13, color: "#555", alignSelf: "center" }}>{requests.filter(r => requestFilter === "all" ? true : requestFilter === "open" ? !r.fulfilled : r.fulfilled).length} requests</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {requests.filter(r => requestFilter === "all" ? true : requestFilter === "open" ? !r.fulfilled : r.fulfilled).sort((a, b) => b.votes - a.votes).map(req => (
                <div key={req.id} style={{ background: req.fulfilled ? "rgba(0,200,120,0.04)" : "rgba(255,255,255,0.03)", border: `1px solid ${req.fulfilled ? "rgba(0,200,120,0.2)" : "rgba(255,255,255,0.07)"}`, borderRadius: 16, padding: 18, display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div onClick={() => !req.fulfilled && handleVoteRequest(req.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 52, background: votedRequests.includes(req.id) ? "rgba(0,200,120,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${votedRequests.includes(req.id) ? "rgba(0,200,120,0.4)" : "rgba(255,255,255,0.1)"}`, borderRadius: 12, padding: "10px 8px", cursor: req.fulfilled ? "default" : "pointer", transition: "all 0.2s" }}>
                    <span style={{ fontSize: 18 }}>{votedRequests.includes(req.id) ? "✅" : "👆"}</span>
                    <span style={{ fontSize: 16, fontWeight: 800, color: votedRequests.includes(req.id) ? "#00c878" : "#e8e8f0", marginTop: 4 }}>{req.votes}</span>
                    <span style={{ fontSize: 9, color: "#555", marginTop: 2 }}>votes</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                      <Tag color="#ff8800">{req.courseCode}</Tag>
                      {req.year && <Tag color="#0088ff">{req.year}</Tag>}
                      {req.level && <Tag color="#8855ff">{req.level}</Tag>}
                      {req.mode && <Tag color={req.mode === "Part Time" ? "#ff8800" : "#444"}>{req.mode}</Tag>}
                      {req.fulfilled && <Tag color="#00c878">✅ Fulfilled</Tag>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{req.title}</div>
                    <div style={{ fontSize: 12, color: "#555" }}>{req.department} • Requested by {req.requestedBy} • {req.date}</div>
                    {req.note && <div style={{ fontSize: 12, color: "#888", marginTop: 6, background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "6px 10px", fontStyle: "italic" }}>"{req.note}"</div>}
                  </div>
                  {!req.fulfilled && (
                    <button onClick={() => { setUploadForm(p => ({ ...p, courseCode: req.courseCode, title: req.title, department: req.department, year: req.year || "", level: req.level || "", mode: req.mode || "" })); setUploadStep(1); setScreen("upload"); showToast("Filling upload form with request details 📝"); }} style={{ background: "rgba(0,200,120,0.1)", border: "1px solid rgba(0,200,120,0.3)", color: "#00c878", borderRadius: 10, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "'Sora', sans-serif", flexShrink: 0 }}>📤 Upload</button>
                  )}
                </div>
              ))}
            </div>
            {requests.filter(r => requestFilter === "all" ? true : requestFilter === "open" ? !r.fulfilled : r.fulfilled).length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No requests here yet</div>
                <button onClick={() => setShowRequestForm(true)} style={primaryBtn}>Be the first to request</button>
              </div>
            )}
          </div>
        )}

      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 20, background: "rgba(10,10,15,0.95)", backdropFilter: "blur(16px)", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", padding: "8px 0 16px" }}>
        {[
          { icon: "🏠", label: "Home", s: "home" },
          { icon: "📚", label: "Browse", s: "browse" },
          { icon: "📋", label: "Requests", s: "request" },
          { icon: "⬆️", label: "Upload", s: "upload" },
          { icon: "👤", label: "Profile", s: user ? "profile" : null, action: !user ? () => setShowAuth(true) : null }
        ].map(item => (
          <div key={item.label} onClick={() => item.action ? item.action() : item.s && setScreen(item.s)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer", padding: "6px 0" }}>
            <div style={{ fontSize: 20 }}>{item.icon}</div>
            <div style={{ fontSize: 10, color: screen === item.s ? "#00c878" : "#555", fontWeight: screen === item.s ? 700 : 400, transition: "color 0.2s" }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        select option { background: #1a1a2e; color: #e8e8f0; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
      `}</style>
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 12, padding: "14px 16px", color: "#e8e8f0", fontSize: 15,
  outline: "none", marginBottom: 16, fontFamily: "'Sora', sans-serif", display: "block"
};
const primaryBtn = {
  width: "100%", background: "linear-gradient(135deg, #00c878, #0088ff)",
  border: "none", borderRadius: 12, padding: "14px 24px", color: "#fff",
  fontWeight: 700, fontSize: 15, cursor: "pointer", display: "block",
  marginBottom: 12, fontFamily: "'Sora', sans-serif", letterSpacing: "-0.3px"
};
const labelStyle = { display: "block", fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, letterSpacing: "0.5px" };
const NavBtn = ({ active, onClick, children }) => (
  <button onClick={onClick} style={{ background: active ? "rgba(0,200,120,0.1)" : "transparent", border: `1px solid ${active ? "rgba(0,200,120,0.4)" : "transparent"}`, color: active ? "#00c878" : "#888", borderRadius: 8, padding: "7px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Sora', sans-serif" }}>
    {children}
  </button>
);
const Tag = ({ color, children }) => (
  <span style={{ background: `${color}18`, border: `1px solid ${color}44`, color: color, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, letterSpacing: "0.3px" }}>
    {children}
  </span>
);
