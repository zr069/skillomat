export default function ResponsibleGamingPage() {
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
          marginBottom: "12px",
        }}
      >
        Verantwortungsvolles Spielen
      </h1>
      <p style={{ marginBottom: "40px", color: "#4a6a8a" }}>
        Ihre Sicherheit und Ihr Wohlbefinden stehen für uns an erster Stelle.
      </p>

      {/* Intro */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Unser Engagement
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Skillomat ist eine Plattform für Geschicklichkeitsspiele, bei der Können und Strategie
          im Vordergrund stehen. Dennoch ist uns bewusst, dass Spielen - auch wenn es auf
          Geschicklichkeit basiert - Risiken bergen kann. Wir setzen uns aktiv für den Schutz
          unserer Nutzer ein und stellen verschiedene Werkzeuge und Informationen bereit, um
          verantwortungsvolles Spielverhalten zu fördern.
        </p>
        <p>
          Wir möchten, dass Skillomat für Sie eine unterhaltsame Freizeitbeschäftigung bleibt. Sollte
          das Spielen für Sie oder Ihr Umfeld zur Belastung werden, bitten wir Sie, die nachfolgenden
          Hilfsangebote zu nutzen.
        </p>
      </section>

      {/* Altersbeschränkung */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Altersbeschränkung: Nur ab 18 Jahren
        </h2>
        <div
          style={{
            background: "#162a45",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
            padding: "20px 24px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span style={{ fontSize: "36px", lineHeight: 1 }}>18+</span>
          <p style={{ margin: 0 }}>
            Die Nutzung von Skillomat ist ausschließlich Personen gestattet, die das 18.
            Lebensjahr vollendet haben. Bei der Registrierung und vor der ersten Auszahlung
            führen wir eine Altersverifikation durch.
          </p>
        </div>
        <p>
          Wir setzen technische Maßnahmen ein, um den Zugang für Minderjährige zu verhindern.
          Eltern wird empfohlen, Kinderschutzsoftware zu verwenden, um den Zugriff auf
          Spieleplattformen einzuschränken.
        </p>
      </section>

      {/* Einzahlungs- und Einsatzlimits */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Einzahlungs- und Einsatzlimits
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Sie können in Ihren Kontoeinstellungen individuelle Limits festlegen, um Ihre Ausgaben
          zu kontrollieren:
        </p>
        <ul style={{ paddingLeft: "24px", marginBottom: "12px" }}>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Tägliches Einzahlungslimit:</strong> Begrenzen
            Sie den Betrag, den Sie pro Tag einzahlen können.
          </li>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Wöchentliches Einzahlungslimit:</strong>{" "}
            Begrenzen Sie den Betrag, den Sie pro Woche einzahlen können.
          </li>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Monatliches Einzahlungslimit:</strong> Begrenzen
            Sie den Betrag, den Sie pro Monat einzahlen können.
          </li>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Einsatzlimit pro Spiel:</strong> Legen Sie einen
            Höchsteinsatz pro einzelnem Spiel fest.
          </li>
        </ul>
        <p>
          Erhöhungen von Limits werden erst nach einer Wartezeit von 24 Stunden wirksam.
          Senkungen der Limits gelten sofort.
        </p>
      </section>

      {/* Selbstsperre */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Selbstsperre (Self-Exclusion)
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Wenn Sie das Gefühl haben, dass Sie eine Pause benötigen, können Sie sich selbst von der
          Plattform ausschließen. Folgende Optionen stehen Ihnen zur Verfügung:
        </p>
        <ul style={{ paddingLeft: "24px", marginBottom: "12px" }}>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Auszeit (Cool-off):</strong> Vorübergehende
            Sperre für 24 Stunden, 7 Tage oder 30 Tage.
          </li>
          <li style={{ marginBottom: "8px" }}>
            <strong style={{ color: "#b0c8e0" }}>Selbstsperre:</strong> Langfristiger Ausschluss
            für 6 Monate, 1 Jahr oder unbefristet.
          </li>
        </ul>
        <p style={{ marginBottom: "12px" }}>
          Während einer Selbstsperre ist es nicht möglich, sich einzuloggen, Spiele zu spielen
          oder Einzahlungen vorzunehmen. Eine vorzeitige Aufhebung der Sperre ist nicht möglich.
        </p>
        <p>
          Sie können eine Selbstsperre in Ihren Kontoeinstellungen aktivieren oder indem Sie sich
          an unseren Support wenden:{" "}
          <a href="mailto:support@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            support@skillomat.de
          </a>
        </p>
      </section>

      {/* Anzeichen problematischen Spielverhaltens */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Anzeichen problematischen Spielverhaltens
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Folgende Anzeichen können darauf hindeuten, dass Ihr Spielverhalten problematisch
          geworden ist:
        </p>
        <ul style={{ paddingLeft: "24px" }}>
          <li style={{ marginBottom: "8px" }}>
            Sie spielen länger oder häufiger als ursprünglich geplant.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie setzen mehr Geld ein, als Sie sich leisten können zu verlieren.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie versuchen, Verluste durch höhere Einsätze auszugleichen.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie vernachlässigen berufliche, familiäre oder soziale Verpflichtungen.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie leihen sich Geld, um spielen zu können.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie fühlen sich gereizt oder unruhig, wenn Sie nicht spielen können.
          </li>
          <li style={{ marginBottom: "8px" }}>
            Sie verheimlichen Ihr Spielverhalten vor Familie oder Freunden.
          </li>
        </ul>
      </section>

      {/* Hilfsangebote */}
      <section style={{ marginBottom: "36px" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Hilfsangebote und Beratung
        </h2>
        <p style={{ marginBottom: "20px" }}>
          Wenn Sie oder jemand in Ihrem Umfeld Hilfe benötigt, wenden Sie sich bitte an eine der
          folgenden Beratungsstellen:
        </p>

        <div
          style={{
            background: "#162a45",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
            padding: "20px 24px",
            marginBottom: "16px",
          }}
        >
          <p style={{ color: "#fff", fontWeight: 700, marginBottom: "6px" }}>
            Bundeszentrale für gesundheitliche Aufklärung (BZgA)
          </p>
          <p style={{ marginBottom: "4px" }}>
            Telefon:{" "}
            <a href="tel:08001372700" style={{ color: "#00c8ff", textDecoration: "none" }}>
              0800 1 37 27 00
            </a>{" "}
            (kostenlos, anonym)
          </p>
          <p>
            Webseite:{" "}
            <a
              href="https://www.check-dein-spiel.de"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00c8ff", textDecoration: "none" }}
            >
              www.check-dein-spiel.de
            </a>
          </p>
        </div>

        <div
          style={{
            background: "#162a45",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
            padding: "20px 24px",
            marginBottom: "16px",
          }}
        >
          <p style={{ color: "#fff", fontWeight: 700, marginBottom: "6px" }}>
            Spielsuchthilfe Deutschland
          </p>
          <p style={{ marginBottom: "4px" }}>
            Telefon:{" "}
            <a href="tel:08001529529" style={{ color: "#00c8ff", textDecoration: "none" }}>
              0800 1 52 95 29
            </a>{" "}
            (kostenlos)
          </p>
          <p>
            Webseite:{" "}
            <a
              href="https://www.spielsucht-therapie.de"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00c8ff", textDecoration: "none" }}
            >
              www.spielsucht-therapie.de
            </a>
          </p>
        </div>

        <div
          style={{
            background: "#162a45",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
            padding: "20px 24px",
          }}
        >
          <p style={{ color: "#fff", fontWeight: 700, marginBottom: "6px" }}>
            Anonyme Spieler (Gamblers Anonymous)
          </p>
          <p>
            Webseite:{" "}
            <a
              href="https://www.anonyme-spieler.org"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00c8ff", textDecoration: "none" }}
            >
              www.anonyme-spieler.org
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
