import { ArrowUpRight, Check, MessageSquare, FileText, CornerDownRight } from "lucide-react";

export function RecoveryIllustration() {
  return (
    <div
      className="recovery-visual"
      role="img"
      aria-label="Illustrative recovery process: an unsold estimate is reviewed, approved email follow-up begins, and an interested homeowner is handed back to your sales team."
    >
      <div className="visual-orbit orbit-one" />
      <div className="visual-orbit orbit-two" />
      <div className="visual-topline">
        <span className="status-dot" /> THE OPPORTUNITY IS ALREADY THERE
      </div>
      <div className="estimate-card">
        <div className="card-icon">
          <FileText aria-hidden="true" />
        </div>
        <div>
          <span className="visual-label">IN YOUR PIPELINE</span>
          <strong>
            Estimate sent.
            <br />
            Conversation paused.
          </strong>
        </div>
        <span className="quiet-tag">Unsold</span>
      </div>
      <div className="connector">
        <span />
        <CornerDownRight aria-hidden="true" />
      </div>
      <div className="review-card">
        <div className="review-heading">
          <span className="brand-spark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <strong>A careful second look.</strong>
        </div>
        <div className="review-check">
          <Check aria-hidden="true" /> Record reviewed
        </div>
        <div className="review-check">
          <Check aria-hidden="true" /> Client-approved follow-up
        </div>
        <div className="review-line">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="handoff-card">
        <MessageSquare aria-hidden="true" />
        <div>
          <span className="visual-label">WHEN INTEREST RETURNS</span>
          <strong>Your team takes it from here.</strong>
        </div>
        <ArrowUpRight aria-hidden="true" />
      </div>
      <div className="visual-bottom">
        <span>Old estimate. New conversation.</span>
        <span>Illustrative process</span>
      </div>
    </div>
  );
}
