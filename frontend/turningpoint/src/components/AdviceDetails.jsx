export default function AdviceDetails({ decision }) {
  const groups = [
    ['actionPlan', 'Your action plan'],
    ['tradeoffs', 'Tradeoffs to consider'],
    ['assumptions', 'Assumptions and limits'],
    ['followUpQuestions', 'Details that would improve this answer'],
  ];
  return (
    <div style={{ display: 'grid', gap: '20px', marginBottom: '24px' }}>
      {decision.adviceSource && (
        <p style={{ margin: 0, fontSize: '0.9rem' }}>
          {decision.adviceSource === 'gemini' ? 'Contextual advice generated with Gemini.' :
            decision.availability === 'not-configured' ? 'Offline guidance: Gemini is not configured.' : 'Offline guidance: Gemini is temporarily unavailable.'}
          {' '}{decision.modelSource === 'trained-model' ? 'Behavioral indicators come from the trained models.' : 'Behavioral models are unavailable; chart scores use rules.'}
        </p>
      )}
      {groups.map(([key, title]) => decision[key]?.length > 0 && (
        <div key={key}>
          <h3 style={{ marginBottom: '8px' }}>{title}</h3>
          {key === 'actionPlan' ? (
            <ol style={{ margin: 0, paddingLeft: '24px', lineHeight: 1.8 }}>
              {decision[key].map((item, i) => <li key={i}>{item}</li>)}
            </ol>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '24px', lineHeight: 1.8 }}>
              {decision[key].map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          )}
        </div>
      ))}
      {decision.reconsiderWhen && <p style={{ margin: 0, lineHeight: 1.8 }}><strong>Reconsider when: </strong>{decision.reconsiderWhen}</p>}
    </div>
  );
}
