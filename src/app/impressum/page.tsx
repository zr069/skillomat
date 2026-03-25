export default function ImpressumPage() {
  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "48px 20px 80px",
        color: "#8aa4c0",
        fontSize: "15px",
        lineHeight: 1.7,
      }}
    >
      <h1
        style={{
          color: "#fff",
          fontWeight: 800,
          fontSize: "36px",
          marginBottom: "40px",
        }}
      >
        Impressum
      </h1>

      {/* Angaben gemäß § 5 TMG */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Angaben gemäß § 5 TMG
        </h2>
        <p style={{ marginBottom: "4px", color: "#b0c8e0", fontWeight: 600 }}>Devory IT GmbH</p>
        <p style={{ marginBottom: "4px" }}>Frankfurter Straße 84</p>
        <p style={{ marginBottom: "4px" }}>65779 Kelkheim (Taunus)</p>
        <p>Germany</p>
      </section>

      {/* Vertreten durch */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Vertreten durch
        </h2>
        <p>Geschäftsführer: Max Mustermann</p>
      </section>

      {/* Kontakt */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Kontakt
        </h2>
        <p style={{ marginBottom: "4px" }}>
          Telefon:{" "}
          <a href="tel:+4930123456789" style={{ color: "#00c8ff", textDecoration: "none" }}>
            +49 (0) 30 123 456 789
          </a>
        </p>
        <p style={{ marginBottom: "4px" }}>
          E-Mail:{" "}
          <a href="mailto:info@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            info@skillomat.de
          </a>
        </p>
        <p>
          Webseite:{" "}
          <a href="https://www.skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            www.skillomat.de
          </a>
        </p>
      </section>

      {/* Handelsregister */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Handelsregister
        </h2>
        <p style={{ marginBottom: "4px" }}>Registergericht: Amtsgericht Charlottenburg, Berlin</p>
        <p>Registernummer: HRB 234567 B</p>
      </section>

      {/* Umsatzsteuer-ID */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Umsatzsteuer-Identifikationsnummer
        </h2>
        <p>
          Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
        </p>
        <p style={{ color: "#b0c8e0", fontWeight: 600 }}>DE 123 456 789</p>
      </section>

      {/* Verantwortlich für den Inhalt */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV
        </h2>
        <p style={{ marginBottom: "4px" }}>Max Mustermann</p>
        <p style={{ marginBottom: "4px" }}>Devory IT GmbH</p>
        <p style={{ marginBottom: "4px" }}>Frankfurter Straße 84</p>
        <p>65779 Kelkheim (Taunus), Germany</p>
      </section>

      {/* Streitschlichtung */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          EU-Streitschlichtung
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS)
          bereit:{" "}
          <a
            href="https://ec.europa.eu/consumers/odr"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#00c8ff", textDecoration: "none" }}
          >
            https://ec.europa.eu/consumers/odr
          </a>
        </p>
        <p>
          Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </section>

      {/* Haftung für Inhalte */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Haftung für Inhalte
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten
          nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als
          Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
          Informationen zu überwachen oder nach Umständen zu forschen, die auf eine
          rechtswidrige Tätigkeit hinweisen.
        </p>
        <p>
          Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den
          allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch
          erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei
          Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte
          umgehend entfernen.
        </p>
      </section>

      {/* Haftung für Links */}
      <section style={{ marginBottom: "36px" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Haftung für Links
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen
          Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr
          übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder
          Betreiber der Seiten verantwortlich.
        </p>
        <p>
          Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße
          überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.
          Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete
          Anhaltspunkte einer Rechtsverletzung nicht zumutbar.
        </p>
      </section>
    </div>
  );
}
