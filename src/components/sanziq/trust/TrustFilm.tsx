import './TrustFilm.css';

/** Trust-building founder/expert film. Add the supplied video as public/creator-trust.mp4. */
export function TrustFilm() {
  return (
    <section className="szl-trust-film" aria-labelledby="trust-film-title">
      <video className="szl-trust-video" autoPlay muted loop playsInline preload="metadata" poster="/images/abc.png">
        <source src="/images/vid.mp4" type="video/mp4" />
      </video>
      <div className="szl-trust-content" data-szl-reveal>
        <p className="szl-trust-kicker">BUILT WITH CREATORS IN MIND</p>
        <h2 id="trust-film-title">Built for what<br />creators <em>really</em> need.</h2>
      </div>
    </section>
  );
}
