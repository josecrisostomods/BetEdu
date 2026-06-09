import { Brain, ShieldAlert } from 'lucide-react';
import { BIAS_EDUCATION } from './biasEducation';

const BiasEducationPanel = ({ compact = false }) => {
  const items = compact ? BIAS_EDUCATION.slice(0, 6) : BIAS_EDUCATION;

  return (
    <section className={`bias-education-panel ${compact ? 'is-compact' : ''}`}>
      <div className="bias-panel-heading">
        <div>
          <p className="panel-label">Psicologia da aposta</p>
          <h4>Vieses comuns em apostas e cassino online</h4>
        </div>
        <Brain size={24} />
      </div>

      <div className="bias-grid">
        {items.map((item) => (
          <article className="bias-card" key={item.id}>
            <div className="bias-card-top">
              <strong>{item.label}</strong>
              <span>{item.usedIn}</span>
            </div>
            <p><b>Gatilho:</b> {item.trigger}</p>
            <div className="bias-risk">
              <ShieldAlert size={16} />
              <span>{item.risk}</span>
            </div>
            <small><b>Antidoto:</b> {item.counter}</small>
          </article>
        ))}
      </div>
    </section>
  );
};

export default BiasEducationPanel;
