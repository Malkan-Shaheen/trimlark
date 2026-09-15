import { ArrowDownRight, Heart, MessageCircle } from 'lucide-react';
import './CreatorSignal.css';

export function CreatorSignal() {
  return (
    <section className="szl-signal" aria-labelledby="szl-signal-heading">
      <div className="szl-container szl-signal-layout">
        <header className="szl-signal-copy" data-szl-reveal>
          <p className="szl-eyebrow">01 — THE OPPORTUNITY</p>
          <h2 id="szl-signal-heading">Your audience is<br /><em>already asking.</em></h2>
          <p>The questions beneath your posts are more than engagement. They are a live brief for the thing only you can make.</p>
        </header>

        <div className="szl-signal-editorial" data-szl-reveal aria-hidden="true">
          <span className="szl-signal-vertical">THE COMMENT SECTION, REIMAGINED</span>
          <div className="szl-signal-thread">
            <div className="szl-signal-thread-top"><span><i /> @creatorname</span><span>✦ 142K</span></div>
            <div className="szl-signal-comment szl-signal-comment-main"><span className="szl-signal-avatar">A</span><p><b>@alina.creates</b> Can you show us exactly how you plan all of this? <Heart fill="currentColor" /></p><small>2d · 1,248 likes</small></div>
            <div className="szl-signal-comment szl-signal-comment-small"><span className="szl-signal-avatar">M</span><p><b>@mila</b> I would buy this in a second.</p></div>
            <div className="szl-signal-comment szl-signal-comment-small szl-signal-comment-last"><span className="szl-signal-avatar">J</span><p><b>@jordan</b> Please make a template!</p></div>
          </div>
          <div className="szl-signal-margin-note"><MessageCircle /><span>One question<br />can become<br /><strong>your next offer.</strong></span><ArrowDownRight /></div>
          <div className="szl-signal-index"><span>YOUR AUDIENCE<br />IS THE BRIEF</span><strong>01</strong></div>
        </div>
      </div>
    </section>
  );
}
