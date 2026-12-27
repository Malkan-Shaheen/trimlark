import './TrustFilm.css';

export function TrustFilm() {
  return (
    <section className="szl-trust-film" aria-labelledby="trust-film-title">
      <video className="szl-trust-video" autoPlay muted loop playsInline preload="metadata">
        <source src="/images/studio-talk.mp4" type="video/mp4" />
      </video>
      <div className="szl-trust-content" data-szl-reveal>
        <p className="szl-trust-kicker"></p>
        <h2 id="trust-film-title">You keep talking.<br />We <em>keep</em> cutting.</h2>
      </div>
    </section>
  );
}
