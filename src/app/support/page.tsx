import Link from "next/link";

export default function SupportPage() {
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
        Support
      </h1>
      <p style={{ marginBottom: "40px", color: "#4a6a8a" }}>
        Wir sind für dich da. Finde schnelle Antworten oder kontaktiere unser Team direkt.
      </p>

      {/* FAQ Verweis */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Häufige Fragen
        </h2>
        <p style={{ marginBottom: "16px" }}>
          Viele Fragen lassen sich schnell über unsere FAQ-Seite beantworten. Dort findest du
          Informationen zu Einzahlungen, Auszahlungen, Spielregeln, Kontosicherheit und mehr.
        </p>
        <Link
          href="/faq"
          style={{
            display: "inline-block",
            background: "#00c8ff",
            color: "#0e1e35",
            fontWeight: 700,
            fontSize: "15px",
            padding: "12px 28px",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          Zu den FAQ
        </Link>
      </section>

      {/* Kontaktmöglichkeiten */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "20px" }}>
          Kontaktmöglichkeiten
        </h2>

        <div style={{ display: "grid", gap: "16px" }}>
          {/* E-Mail */}
          <div
            style={{
              background: "#162a45",
              border: "1px solid #1e3a5f",
              borderRadius: "10px",
              padding: "24px",
            }}
          >
            <h3 style={{ color: "#fff", fontWeight: 700, fontSize: "17px", marginBottom: "8px" }}>
              E-Mail-Support
            </h3>
            <p style={{ marginBottom: "8px" }}>
              Schreibe uns eine E-Mail und wir melden uns so schnell wie möglich bei dir.
            </p>
            <p style={{ marginBottom: "4px" }}>
              <a href="mailto:support@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
                support@skillomat.de
              </a>
            </p>
            <p style={{ color: "#4a6a8a", fontSize: "13px" }}>
              Antwortzeit: in der Regel innerhalb von 24 Stunden
            </p>
          </div>

          {/* Dringende Anliegen */}
          <div
            style={{
              background: "#162a45",
              border: "1px solid #1e3a5f",
              borderRadius: "10px",
              padding: "24px",
            }}
          >
            <h3 style={{ color: "#fff", fontWeight: 700, fontSize: "17px", marginBottom: "8px" }}>
              Dringende Anliegen
            </h3>
            <p style={{ marginBottom: "8px" }}>
              Bei kontobezogenen Sicherheitsproblemen (z. B. unbefugter Zugriff, Betrugsverdacht)
              erreichst du unser Sicherheitsteam unter:
            </p>
            <p style={{ marginBottom: "4px" }}>
              <a href="mailto:security@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
                security@skillomat.de
              </a>
            </p>
            <p style={{ color: "#4a6a8a", fontSize: "13px" }}>
              Antwortzeit: in der Regel innerhalb von 4 Stunden
            </p>
          </div>

          {/* Verifizierung */}
          <div
            style={{
              background: "#162a45",
              border: "1px solid #1e3a5f",
              borderRadius: "10px",
              padding: "24px",
            }}
          >
            <h3 style={{ color: "#fff", fontWeight: 700, fontSize: "17px", marginBottom: "8px" }}>
              Verifizierung (KYC)
            </h3>
            <p style={{ marginBottom: "8px" }}>
              Fragen zur Identitätsverifizierung oder zum Upload deiner Dokumente? Unser
              Verifizierungsteam hilft dir weiter.
            </p>
            <p style={{ marginBottom: "4px" }}>
              <a href="mailto:verify@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
                verify@skillomat.de
              </a>
            </p>
            <p style={{ color: "#4a6a8a", fontSize: "13px" }}>
              Bearbeitungszeit: 1-3 Werktage
            </p>
          </div>
        </div>
      </section>

      {/* Was wir brauchen */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          So können wir dir am schnellsten helfen
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Damit wir dein Anliegen schnell bearbeiten können, bitten wir dich, folgende
          Informationen in deiner Nachricht anzugeben:
        </p>
        <ul style={{ paddingLeft: "24px" }}>
          <li style={{ marginBottom: "6px" }}>
            Dein <strong style={{ color: "#b0c8e0" }}>Benutzername</strong> auf Skillomat
          </li>
          <li style={{ marginBottom: "6px" }}>
            Die <strong style={{ color: "#b0c8e0" }}>E-Mail-Adresse</strong>, mit der du
            registriert bist
          </li>
          <li style={{ marginBottom: "6px" }}>
            Eine <strong style={{ color: "#b0c8e0" }}>genaue Beschreibung</strong> deines
            Anliegens
          </li>
          <li style={{ marginBottom: "6px" }}>
            Falls zutreffend:{" "}
            <strong style={{ color: "#b0c8e0" }}>Screenshots</strong> oder die{" "}
            <strong style={{ color: "#b0c8e0" }}>Spiel-ID</strong> des betroffenen Spiels
          </li>
        </ul>
      </section>

      {/* Erreichbarkeit */}
      <section style={{ marginBottom: "36px" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          Erreichbarkeit
        </h2>
        <div
          style={{
            background: "#162a45",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
            padding: "24px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "8px 20px",
              alignItems: "start",
            }}
          >
            <p style={{ color: "#b0c8e0", fontWeight: 600 }}>Montag - Freitag:</p>
            <p>09:00 - 22:00 Uhr (MEZ)</p>
            <p style={{ color: "#b0c8e0", fontWeight: 600 }}>Samstag - Sonntag:</p>
            <p>10:00 - 18:00 Uhr (MEZ)</p>
            <p style={{ color: "#b0c8e0", fontWeight: 600 }}>Feiertage:</p>
            <p>Eingeschränkter Support, E-Mails werden am nächsten Werktag bearbeitet</p>
          </div>
        </div>
      </section>
    </div>
  );
}
