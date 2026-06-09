import { Scale } from 'lucide-react';
import './Games.css';

const GameMathBadge = ({ rtp, margin, reference }) => (
  <div className="math-standard-card">
    <Scale size={19} />
    <div>
      <span>Padrao de mercado regulado</span>
      <strong>RTP {rtp} / margem {margin}</strong>
      <small>{reference}</small>
    </div>
  </div>
);

export default GameMathBadge;
