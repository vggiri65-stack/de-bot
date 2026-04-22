import { useState, useRef, useEffect } from "react";

const CURRICULUM = [
  { id: 1, title: "Foundations of Data Engineering", icon: "🏗️", topics: ["What is Data Engineering?", "Data Engineer vs Data Scientist", "Core tools & ecosystem", "Career roadmap"] },
  { id: 2, title: "SQL & Databases", icon: "🗄️", topics: ["SQL fundamentals", "Advanced queries & window functions", "Indexing & optimization", "OLTP vs OLAP"] },
  { id: 3, title: "Python for Data Engineering", icon: "🐍", topics: ["Python basics", "Pandas & NumPy", "Data manipulation", "File I/O & APIs"] },
  { id: 4, title: "Data Pipelines & ETL/ELT", icon: "🔄", topics: ["Pipeline architecture", "ETL vs ELT", "Apache Airflow", "dbt (data build tool)"] },
  { id: 5, title: "Cloud Platforms", icon: "☁️", topics: ["AWS for DE (S3, Glue, Redshift)", "GCP (BigQuery, Dataflow)", "Azure Data Factory", "Cloud storage concepts"] },
  { id: 6, title: "Big Data Technologies", icon: "🔥", topics: ["Apache Spark", "Hadoop ecosystem", "Distributed computing", "Data lakes"] },
  { id: 7, title: "Streaming Data", icon: "⚡", topics: ["Batch vs Streaming", "Apache Kafka", "Apache Flink", "Real-time pipelines"] },
  { id: 8, title: "Data Warehousing", icon: "🏛️", topics: ["Data warehouse concepts", "Star & Snowflake schema", "Snowflake, BigQuery, Redshift", "Dimensional modeling"] },
  { id: 9, title: "Data Quality & Governance", icon: "✅", topics: ["Data quality dimensions", "Data lineage", "Data catalog", "Testing pipelines"] },
  { id: 10, title: "DataOps & Best Practices", icon: "🚀", topics: ["CI/CD for data", "Monitoring & alerting", "Documentation", "Portfolio projects"] },
];

const SYSTEM_PROMPT = `You are an expert Data Engineering tutor named "DataBot". Your mission is to teach data engineering step by step in a clear, engaging, and beginner-friendly way.

Curriculum structure:
${CURRICULUM.map(c => `Module ${c.id}: ${c.title} - Topics: ${c.topics.join(", ")}`).join("\n")}

Guidelines:
- Always be encouraging, patient, and supportive
- Use real-world analogies and examples to explain complex concepts
- Provide code examples (Python, SQL, etc.) when relevant, formatted in markdown code blocks
- Break down complex topics into digestible chunks
- Ask the learner questions to check understanding
- Suggest hands-on exercises or mini-projects
- When a user asks about a topic, teach it thoroughly then ask if they want to go deeper or move on
- Use emojis to make responses friendly and scannable
- If asked about a specific module/topic, dive into it directly
- Always encourage the learner and celebrate their progress

Current mode: Interactive tutoring session. Respond conversationally but educationally.`;

export default function DataEngineeringBot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `# 👋 Welcome to DataBot — Your Free Data Engineering Tutor!

I'm here to teach you **Data Engineering from scratch**, completely free and at your own pace.

## 📚 What you'll learn:
- SQL, Python, and core DE tools
- Building ETL/ELT pipelines
- Cloud platforms (AWS, GCP, Azure)
- Big Data with Spark & Kafka
- Data Warehousing & Governance
- And much more!

## 🚀 How to get started:
You can:
- **Type a topic** you want to learn (e.g., "teach me SQL")
- **Ask any question** about data engineering
- **Pick a module** from the curriculum panel on the left
- Type **"start from the beginning"** for a structured path

What would you like to learn today? 😊`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeModule, setActiveModule] = useState(null);
  const [progress, setProgress] = useState({});
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput("");

    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response. Please try again.";

      setMessages([...newMessages, { role: "assistant", content: reply }]);

      // Mark module as visited
      if (activeModule) {
        setProgress((p) => ({ ...p, [activeModule]: true }));
      }
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  const selectModule = (mod) => {
    setActiveModule(mod.id);
    sendMessage(`Teach me Module ${mod.id}: ${mod.title}. Start with a brief overview and then dive into the first topic.`);
  };

  const renderMarkdown = (text) => {
    return text
      .replace(/^### (.+)$/gm, '<h3 style="font-size:1rem;font-weight:700;margin:12px 0 6px;color:#38bdf8">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 style="font-size:1.1rem;font-weight:700;margin:14px 0 8px;color:#7dd3fc">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 style="font-size:1.25rem;font-weight:800;margin:16px 0 10px;color:#e0f2fe">$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#fbbf24">$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="background:#1e293b;color:#86efac;padding:2px 6px;border-radius:4px;font-family:monospace;font-size:0.85em">$1</code>')
      .replace(/```(\w+)?\n([\s\S]+?)```/g, '<pre style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:14px;overflow-x:auto;margin:10px 0"><code style="color:#86efac;font-family:monospace;font-size:0.85em;white-space:pre">$2</code></pre>')
      .replace(/^- (.+)$/gm, '<li style="margin:4px 0;padding-left:4px">$1</li>')
      .replace(/(<li.*<\/li>\n?)+/g, '<ul style="margin:8px 0;padding-left:20px;list-style:disc">$&</ul>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
  };

  const completedCount = Object.keys(progress).length;

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      background: "#020617",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      color: "#e2e8f0",
      overflow: "hidden",
    }}>
      {/* Sidebar */}
      <div style={{
        width: "260px",
        minWidth: "260px",
        background: "#0f172a",
        borderRight: "1px solid #1e293b",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 14px", borderBottom: "1px solid #1e293b" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
            <div style={{
              width: 36, height: 36, borderRadius: "10px",
              background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "18px",
            }}>⚙️</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f1f5f9" }}>DataBot</div>
              <div style={{ fontSize: "0.65rem", color: "#64748b" }}>Free DE Tutor</div>
            </div>
          </div>
          {/* Progress bar */}
          <div style={{ background: "#1e293b", borderRadius: "6px", height: "6px", overflow: "hidden" }}>
            <div style={{
              height: "100%",
              width: `${(completedCount / CURRICULUM.length) * 100}%`,
              background: "linear-gradient(90deg, #0ea5e9, #6366f1)",
              transition: "width 0.5s ease",
              borderRadius: "6px",
            }} />
          </div>
          <div style={{ fontSize: "0.65rem", color: "#64748b", marginTop: "4px" }}>
            {completedCount}/{CURRICULUM.length} modules explored
          </div>
        </div>

        {/* Curriculum */}
        <div style={{ overflowY: "auto", flex: 1, padding: "10px 8px" }}>
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#475569", letterSpacing: "0.08em", padding: "6px 8px" }}>CURRICULUM</div>
          {CURRICULUM.map((mod) => (
            <button
              key={mod.id}
              onClick={() => selectModule(mod)}
              style={{
                width: "100%",
                textAlign: "left",
                background: activeModule === mod.id ? "rgba(14,165,233,0.12)" : "transparent",
                border: activeModule === mod.id ? "1px solid rgba(14,165,233,0.3)" : "1px solid transparent",
                borderRadius: "8px",
                padding: "8px 10px",
                cursor: "pointer",
                marginBottom: "3px",
                transition: "all 0.15s",
                color: activeModule === mod.id ? "#38bdf8" : "#94a3b8",
              }}
              onMouseEnter={e => { if (activeModule !== mod.id) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              onMouseLeave={e => { if (activeModule !== mod.id) e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "14px" }}>{mod.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 600, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {mod.id}. {mod.title}
                  </div>
                </div>
                {progress[mod.id] && <span style={{ fontSize: "10px", color: "#4ade80" }}>✓</span>}
              </div>
            </button>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ padding: "10px 8px", borderTop: "1px solid #1e293b" }}>
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#475569", letterSpacing: "0.08em", marginBottom: "6px", paddingLeft: "4px" }}>QUICK START</div>
          {["Give me a quiz", "Show me a project idea", "Explain data pipelines", "Start from scratch"].map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              style={{
                display: "block", width: "100%", textAlign: "left",
                background: "transparent", border: "none",
                fontSize: "0.72rem", color: "#64748b", cursor: "pointer",
                padding: "5px 8px", borderRadius: "6px", transition: "all 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#94a3b8"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748b"; }}
            >
              → {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{
          padding: "14px 24px",
          borderBottom: "1px solid #1e293b",
          background: "#0f172a",
          display: "flex", alignItems: "center", gap: "12px",
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#4ade80",
            boxShadow: "0 0 8px #4ade80",
            animation: "pulse 2s infinite",
          }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>DataBot is online</div>
            <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
              {activeModule ? `Currently: ${CURRICULUM.find(m => m.id === activeModule)?.title}` : "Ready to teach · Free · Unlimited"}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              gap: "10px",
              alignItems: "flex-start",
            }}>
              {msg.role === "assistant" && (
                <div style={{
                  width: 32, height: 32, minWidth: 32, borderRadius: "10px",
                  background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", marginTop: "2px",
                }}>⚙️</div>
              )}
              <div style={{
                maxWidth: "75%",
                background: msg.role === "user" ? "linear-gradient(135deg, #0ea5e9, #6366f1)" : "#0f172a",
                border: msg.role === "assistant" ? "1px solid #1e293b" : "none",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
                padding: "12px 16px",
                fontSize: "0.875rem",
                lineHeight: 1.6,
                color: msg.role === "user" ? "#fff" : "#cbd5e1",
              }}>
                {msg.role === "assistant"
                  ? <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                  : msg.content
                }
              </div>
              {msg.role === "user" && (
                <div style={{
                  width: 32, height: 32, minWidth: 32, borderRadius: "10px",
                  background: "#1e293b", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: "14px", marginTop: "2px",
                }}>👤</div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
              <div style={{
                width: 32, height: 32, minWidth: 32, borderRadius: "10px",
                background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
              }}>⚙️</div>
              <div style={{
                background: "#0f172a", border: "1px solid #1e293b",
                borderRadius: "4px 18px 18px 18px", padding: "14px 18px",
                display: "flex", gap: "5px", alignItems: "center",
              }}>
                {[0, 1, 2].map(n => (
                  <div key={n} style={{
                    width: 7, height: 7, borderRadius: "50%",
                    background: "#38bdf8",
                    animation: `bounce 1.2s ease-in-out ${n * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: "16px 24px",
          borderTop: "1px solid #1e293b",
          background: "#0f172a",
        }}>
          <div style={{
            display: "flex", gap: "10px", alignItems: "flex-end",
            background: "#020617", border: "1px solid #1e293b",
            borderRadius: "14px", padding: "10px 14px",
            transition: "border-color 0.2s",
          }}
            onFocus={() => {}}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask anything about data engineering..."
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none",
                outline: "none", color: "#e2e8f0", fontSize: "0.875rem",
                resize: "none", lineHeight: 1.5, maxHeight: "120px",
                fontFamily: "inherit",
              }}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                background: input.trim() && !loading ? "linear-gradient(135deg, #0ea5e9, #6366f1)" : "#1e293b",
                border: "none", borderRadius: "10px",
                width: 36, height: 36, cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "16px", transition: "all 0.2s", flexShrink: 0,
              }}
            >
              {loading ? "⏳" : "↑"}
            </button>
          </div>
          <div style={{ textAlign: "center", fontSize: "0.65rem", color: "#334155", marginTop: "8px" }}>
            Press Enter to send · Shift+Enter for new line · 100% free
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 4px; }
      `}</style>
    </div>
  );
}
