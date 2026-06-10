import { useCallback, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, HelpCircle, Lightbulb, X } from 'lucide-react';
import { GAME_TUTORIALS } from './gameTutorials';

const storageKeyFor = (gameId) => `betedu:tutorial:${gameId}:seen`;

const GameTutorial = ({ gameId }) => {
  const tutorial = GAME_TUTORIALS[gameId];
  const [isOpen, setIsOpen] = useState(() => {
    if (!GAME_TUTORIALS[gameId] || typeof window === 'undefined') return false;
    try {
      return !window.localStorage.getItem(storageKeyFor(gameId));
    } catch {
      return true;
    }
  });
  const [stepIndex, setStepIndex] = useState(0);

  const currentStep = useMemo(() => tutorial?.steps?.[stepIndex], [tutorial, stepIndex]);
  const totalSteps = tutorial?.steps?.length ?? 0;

  const markAsSeen = useCallback(() => {
    try {
      window.localStorage.setItem(storageKeyFor(gameId), 'true');
    } catch {
      // localStorage can be unavailable in private browsing; the tutorial still works.
    }
  }, [gameId]);

  const openTutorial = useCallback(() => {
    setStepIndex(0);
    setIsOpen(true);
  }, []);

  const closeTutorial = useCallback(() => {
    markAsSeen();
    setIsOpen(false);
  }, [markAsSeen]);

  const goNext = useCallback(() => {
    if (stepIndex >= totalSteps - 1) {
      closeTutorial();
      return;
    }
    setStepIndex((idx) => idx + 1);
  }, [closeTutorial, stepIndex, totalSteps]);

  const goBack = useCallback(() => {
    setStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  if (!tutorial || !currentStep) return null;

  return (
    <>
      <button type="button" className="tutorial-launch-btn" onClick={openTutorial}>
        <HelpCircle size={18} />
        <span>Como jogar</span>
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          <motion.div
            className="modal-overlay tutorial-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ zIndex: 9999 }}
          >
            <motion.div
              className="tutorial-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${gameId}-tutorial-title`}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
            >
              <div className="tutorial-modal-header">
                <div>
                  <div className="tutorial-eyebrow">
                    <BookOpen size={14} />
                    {tutorial.eyebrow}
                  </div>
                  <h3 id={`${gameId}-tutorial-title`}>{tutorial.title}</h3>
                  <p>{tutorial.summary}</p>
                </div>
                <button type="button" className="icon-btn" onClick={closeTutorial} aria-label="Fechar tutorial">
                  <X size={20} />
                </button>
              </div>

              <div className="tutorial-progress" aria-label={`Passo ${stepIndex + 1} de ${totalSteps}`}>
                {tutorial.steps.map((step, index) => (
                  <button
                    type="button"
                    key={step.title}
                    className={`tutorial-dot ${index === stepIndex ? 'active' : ''}`}
                    onClick={() => setStepIndex(index)}
                    aria-label={`Ir para ${step.title}`}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep.title}
                  className="tutorial-step-card"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <h4>{currentStep.title}</h4>
                  <p>{currentStep.body}</p>
                  <div className="tutorial-insight">
                    <Lightbulb size={18} />
                    <span>{currentStep.insight}</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="tutorial-actions">
                <button type="button" className="btn btn-outline-light" onClick={goBack} disabled={stepIndex === 0}>
                  <ChevronLeft size={18} />
                  Voltar
                </button>
                <span className="tutorial-count">{stepIndex + 1}/{totalSteps}</span>
                <button type="button" className="btn btn-primary-custom" onClick={goNext}>
                  {stepIndex >= totalSteps - 1 ? 'Começar' : 'Próximo'}
                  {stepIndex < totalSteps - 1 && <ChevronRight size={18} />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default GameTutorial;
