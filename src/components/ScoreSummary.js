import React from 'react';
import './ScoreSummary.css';

// Helper functions to interpret scores
const getPhq9Interpretation = (score) => {
  if (score <= 4) return "Minimal depression";
  if (score <= 9) return "Mild depression";
  if (score <= 14) return "Moderate depression";
  if (score <= 19) return "Moderately severe depression";
  return "Severe depression";
};

const getGad7Interpretation = (score) => {
  if (score <= 4) return "Minimal anxiety";
  if (score <= 9) return "Mild anxiety";
  if (score <= 14) return "Moderate anxiety";
  return "Severe anxiety";
};

const ScoreSummary = ({ summary, onRestart }) => {
  if (!summary) return null;

  return (
    <div className="summary-overlay">
      <div className="summary-modal">
        <h2>Session Summary</h2>
        <p className="summary-disclaimer">
          This is not a medical diagnosis. This summary is based on our conversation and is intended to help you understand your feelings. Please consult a healthcare professional for a formal diagnosis.
        </p>
        <div className="summary-grid">
          <div className="score-card">
            <h3>PHQ-9 (Depression)</h3>
            <p className="score">{summary.summary.phq9_total} / 27</p>
            <p className="interpretation">{getPhq9Interpretation(summary.summary.phq9_total)}</p>
          </div>
          <div className="score-card">
            <h3>GAD-7 (Anxiety)</h3>
            <p className="score">{summary.summary.gad7_total} / 21</p>
            <p className="interpretation">{getGad7Interpretation(summary.summary.gad7_total)}</p>
          </div>
          <div className="score-card">
            <h3>BDI (Depression)</h3>
            <p className="score">{summary.summary.bdi_total} / 63</p>
            <p className="interpretation">See a professional for interpretation.</p>
          </div>
           <div className="score-card">
            <h3>HAM-D (Depression)</h3>
            <p className="score">{summary.summary.hamd_total} / 52</p>
            <p className="interpretation">See a professional for interpretation.</p>
          </div>
        </div>
        <button className="restart-button" onClick={onRestart}>
          Start a New Conversation
        </button>
      </div>
    </div>
  );
};

export default ScoreSummary;