import { useEffect, useState } from "react";
import api from "../api";
import LoadingOverlay from "./LoadingOverlay";
import FactorsChart from "./FactorsChart";
import AdviceDetails from "./AdviceDetails";

function Home() {
  const [form, setForm] = useState({
    decision_type: "Career",
    risk: 3,
    stress: 3,
    importance: 3,
    timePressure: 3,
    problem: "",
    context: { optionA: '', optionB: '', deadlineA: '', deadlineB: '', readinessA: '', readinessB: '', hoursPerDay: '', constraints: '' }
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [service, setService] = useState(null);
  useEffect(() => {
    api.get('/health').then(({ data }) => setService(data)).catch(() => setService({ unavailable: true }));
  }, []);
  const updateContext = (key, value) => setForm(current => ({ ...current, context: { ...current.context, [key]: value } }));

  const handleSubmit = async () => {
    if (!form.problem.trim()) {
      setError("Please describe your problem");
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/decision', form);
      if (!['gemini', 'rules'].includes(res.data.adviceSource) || !res.data.actionPlan?.length) {
        throw new Error('The server returned an outdated recommendation. Restart the updated TurningPoint backend and try again.');
      }
      setResult(res.data);
    } catch (error) {
      console.error("Error getting decision:", error);
      setError(error.response?.data?.error || (error.response ? error.message : error.request ? "Could not reach the updated server. Start the backend and try again." : error.message));
    }
    setLoading(false);
  };

  return (
    <>
      <LoadingOverlay isLoading={loading} />
      <main style={{ padding: "24px 0 40px" }}>
        <section style={{ maxWidth: "760px", margin: "0 auto 30px", textAlign: "center" }}>
          <div className="section-title" style={{ justifyContent: "center" }}>
            <span />
            <div>
              <h1 style={{ marginBottom: "0.6rem" }}>TurningPoint</h1>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "1.05rem", lineHeight: 1.75 }}>
                Describe your challenge, set your priorities, and get a recommendation that balances risk, stress, and outcomes.
              </p>
            </div>
          </div>
        </section>

        {service && (service.unavailable || service.version !== 'contextual-v1' || !service.databaseConnected || !service.geminiConfigured) && (
          <p role="status" className="card" style={{ padding: '18px', lineHeight: 1.7 }}>
            {service.unavailable || service.version !== 'contextual-v1'
              ? 'The updated recommendation service is not reachable. Start the updated backend before submitting.'
              : !service.databaseConnected
                ? 'The database is not connected. Recommendations cannot be saved until the connection is restored.'
                : 'Gemini is not configured. Responses will use provisional offline rules and cannot interpret every detail of your question.'}
          </p>
        )}

        <section className="card" style={{ padding: "28px", marginBottom: "30px" }}>
          <div style={{ display: "grid", gap: "20px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "10px", fontWeight: 700, color: "var(--text)" }}>
                Describe your problem
              </label>
              <textarea
                placeholder="e.g., Should I accept a promotion if it means more stress but higher growth?"
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                maxLength={5000}
                aria-label="Describe your problem"
                style={{ minHeight: "140px" }}
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "10px", fontWeight: 700, color: "var(--text)" }}>
                Decision Type
              </label>
              <select
                value={form.decision_type}
                onChange={(e) => setForm({ ...form, decision_type: e.target.value })}
              >
                <option>Career</option>
                <option>Finance</option>
                <option>Education</option>
                <option>Personal Life</option>
                <option>Daily Choices</option>
              </select>
            </div>

            <fieldset style={{ border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', margin: 0, minWidth: 0 }}>
              <legend style={{ fontWeight: 700 }}>What would help us compare your options?</legend>
              <p style={{ margin: '0 0 18px', lineHeight: 1.7 }}>Add deadlines and preparation so the answer can fit your situation. Leave anything unknown blank; the recommendation will explain what is missing.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '18px' }}>
                {[
                  ['optionA', 'First option', 'Study for college exams'],
                  ['optionB', 'Second option', 'Practice DSA for placements'],
                  ['deadlineA', 'First option: deadline', 'Exams start in 10 days'],
                  ['deadlineB', 'Second option: deadline', 'Placement assessment in 3 months'],
                  ['readinessA', 'First option: preparation so far', 'Half the syllabus remains'],
                  ['readinessB', 'Second option: preparation so far', 'Arrays done; trees and graphs remain'],
                ].map(([key, label, placeholder]) => (
                  <label key={key} style={{ display: 'grid', gap: '8px', fontWeight: 600 }}>
                    {label}
                    <input value={form.context[key]} placeholder={placeholder} maxLength={1000} onChange={e => updateContext(key, e.target.value)} />
                  </label>
                ))}
                <label style={{ display: 'grid', gap: '8px', fontWeight: 600 }}>
                  Available hours per day
                  <input type="number" min="0.5" max="16" step="0.5" placeholder="e.g., 5" value={form.context.hoursPerDay} onChange={e => updateContext('hoursPerDay', e.target.value === '' ? '' : Number(e.target.value))} />
                </label>
              </div>
              <label style={{ display: 'grid', gap: '8px', fontWeight: 600, marginTop: '18px' }}>
                Other constraints or consequences
                <textarea maxLength={1000} placeholder="Attendance requirements, minimum grades, finances, or what happens if either option is delayed" value={form.context.constraints} onChange={e => updateContext('constraints', e.target.value)} />
              </label>
              <small>When Gemini is enabled, your question, context, and behavioral indicators are sent to Google to generate advice. Avoid including sensitive personal details.</small>
            </fieldset>

            <div style={{ display: "grid", gap: "18px" }}>
              <div>
                <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: 700, color: "var(--text)" }}>
                  <span>Risk Level</span>
                  <span>{form.risk}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.risk}
                  onChange={(e) => setForm({ ...form, risk: Number(e.target.value) })}
                />
                <small>1 = Conservative, 5 = Aggressive</small>
              </div>

              <div>
                <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: 700, color: "var(--text)" }}>
                  <span>Stress Level</span>
                  <span>{form.stress}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.stress}
                  onChange={(e) => setForm({ ...form, stress: Number(e.target.value) })}
                />
                <small>1 = Low, 5 = High</small>
              </div>

              <div>
                <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: 700, color: "var(--text)" }}>
                  <span>Importance</span>
                  <span>{form.importance}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.importance}
                  onChange={(e) => setForm({ ...form, importance: Number(e.target.value) })}
                />
                <small>1 = Not Important, 5 = Critical</small>
              </div>

              <div>
                <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: 700, color: "var(--text)" }}>
                  <span>Time Pressure</span>
                  <span>{form.timePressure}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.timePressure}
                  onChange={(e) => setForm({ ...form, timePressure: Number(e.target.value) })}
                />
                <small>1 = No Rush, 5 = Urgent</small>
              </div>
            </div>

            {error && <p role="alert" style={{ color: "var(--danger)", margin: 0 }}>{error}</p>}
            <button
              type="button"
              className="primary"
              onClick={handleSubmit}
              disabled={loading}
              style={{ opacity: loading ? 0.75 : 1 }}
            >
              {loading ? "Analyzing..." : "Get Decision"}
            </button>
          </div>
        </section>

        {result && (
          <section className="card" style={{ padding: "24px" }}>
            <div style={{ padding: "20px", borderRadius: "18px", backgroundColor: "var(--emerald-soft)", borderLeft: "4px solid var(--emerald)", marginBottom: "24px" }}>
              <h2 style={{ color: "var(--emerald-strong)", margin: "0 0 10px 0" }}>Recommendation</h2>
              <p style={{ fontSize: "1.1rem", fontWeight: 700, color: "#134e4a", margin: 0 }}>{result.recommendation}</p>
            </div>

            <div style={{ marginBottom: "22px" }}>
              <h3 style={{ color: "#0f172a", margin: "0 0 12px 0" }}>Explanation</h3>
              <p style={{ fontSize: "1rem", lineHeight: 1.8, color: "var(--text-muted)", margin: 0 }}>{result.explanation}</p>
            </div>

            <AdviceDetails decision={result} />
            {result.followUpQuestions?.length > 0 && <p>Update the context above and select Get Decision to refine this answer.</p>}
            <h3 style={{ marginBottom: '12px' }}>Behavioral indicators</h3>
            <p>These scores describe supporting signals; they do not measure whether a choice will succeed.</p>

            {result.factors && <FactorsChart factors={result.factors} />}
          </section>
        )}
      </main>
    </>
  );
}

export default Home;
