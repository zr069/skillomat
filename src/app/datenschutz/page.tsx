export default function DatenschutzPage() {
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
        Datenschutzerklärung
      </h1>
      <p style={{ marginBottom: "40px", color: "#4a6a8a" }}>
        Stand: 01. März 2026 - Skillomat GmbH
      </p>

      {/* Verantwortlicher */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          1. Verantwortlicher
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Verantwortlich für die Datenverarbeitung im Sinne der Datenschutz-Grundverordnung
          (DSGVO) ist:
        </p>
        <p style={{ marginBottom: "4px" }}>Skillomat GmbH</p>
        <p style={{ marginBottom: "4px" }}>Musterstraße 42</p>
        <p style={{ marginBottom: "4px" }}>10115 Berlin, Deutschland</p>
        <p style={{ marginBottom: "4px" }}>
          E-Mail:{" "}
          <a href="mailto:datenschutz@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            datenschutz@skillomat.de
          </a>
        </p>
        <p>Geschäftsführer: Max Mustermann</p>
      </section>

      {/* Erhobene Daten */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          2. Erhobene Daten
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Wir erheben und verarbeiten folgende personenbezogene Daten im Rahmen der Nutzung
          unserer Plattform:
        </p>
        <ul style={{ paddingLeft: "24px", marginBottom: "12px" }}>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Bestandsdaten:</strong> Name, E-Mail-Adresse,
            Geburtsdatum, Wohnanschrift, Benutzername
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Verifizierungsdaten:</strong> Ausweiskopie,
            Adressnachweis (im Rahmen der KYC-Prüfung)
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Zahlungsdaten:</strong> Bankverbindung,
            Transaktionshistorie, Einzahlungs- und Auszahlungsbeträge
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Nutzungsdaten:</strong> Spielverlauf, Einsätze,
            Gewinne, Login-Zeiten, IP-Adresse, Gerätetyp, Browserinformationen
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Kommunikationsdaten:</strong> Support-Anfragen,
            E-Mail-Korrespondenz, Chat-Nachrichten
          </li>
        </ul>
      </section>

      {/* Zweck der Verarbeitung */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          3. Zweck der Verarbeitung
        </h2>
        <p style={{ marginBottom: "12px" }}>Die Verarbeitung Ihrer Daten erfolgt zu folgenden Zwecken:</p>
        <ul style={{ paddingLeft: "24px" }}>
          <li style={{ marginBottom: "6px" }}>Bereitstellung und Betrieb der Plattform</li>
          <li style={{ marginBottom: "6px" }}>Durchführung und Abwicklung von Spielen und Transaktionen</li>
          <li style={{ marginBottom: "6px" }}>
            Identitätsverifizierung und Altersverifikation (gesetzliche Pflicht)
          </li>
          <li style={{ marginBottom: "6px" }}>Betrugsprävention und Schutz vor Geldwäsche</li>
          <li style={{ marginBottom: "6px" }}>
            Gewährleistung der Spielintegrität und Fairness (Anti-Cheat)
          </li>
          <li style={{ marginBottom: "6px" }}>Beantwortung von Support-Anfragen</li>
          <li style={{ marginBottom: "6px" }}>
            Verbesserung unserer Dienste und Nutzererfahrung
          </li>
          <li style={{ marginBottom: "6px" }}>
            Erfüllung gesetzlicher Aufbewahrungs- und Meldepflichten
          </li>
        </ul>
      </section>

      {/* Rechtsgrundlage */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          4. Rechtsgrundlage
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Die Verarbeitung personenbezogener Daten erfolgt auf Grundlage folgender
          Rechtsgrundlagen der DSGVO:
        </p>
        <ul style={{ paddingLeft: "24px" }}>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Art. 6 Abs. 1 lit. b DSGVO</strong> -
            Erfüllung des Nutzungsvertrags (Registrierung, Spielabwicklung, Zahlungen)
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Art. 6 Abs. 1 lit. c DSGVO</strong> -
            Erfüllung rechtlicher Verpflichtungen (KYC, Geldwäscheprävention, steuerliche Pflichten)
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Art. 6 Abs. 1 lit. f DSGVO</strong> -
            Berechtigtes Interesse (Betrugsprävention, Plattformsicherheit, Analyse)
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Art. 6 Abs. 1 lit. a DSGVO</strong> -
            Einwilligung (Newsletter, Marketing, optionale Cookies)
          </li>
        </ul>
      </section>

      {/* Speicherdauer */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          5. Speicherdauer
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Personenbezogene Daten werden nur so lange gespeichert, wie dies für die Erfüllung der
          genannten Zwecke erforderlich ist oder gesetzliche Aufbewahrungsfristen dies
          vorschreiben.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Kontodaten werden nach Löschung des Nutzerkontos innerhalb von 30 Tagen gelöscht,
          sofern keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
        </p>
        <p>
          Steuerlich relevante Daten (z. B. Transaktionsdaten) werden gemäß den handels- und
          steuerrechtlichen Vorschriften für einen Zeitraum von 6 bis 10 Jahren aufbewahrt.
        </p>
      </section>

      {/* Ihre Rechte */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          6. Ihre Rechte
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Sie haben gemäß DSGVO folgende Rechte in Bezug auf Ihre personenbezogenen Daten:
        </p>
        <ul style={{ paddingLeft: "24px" }}>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Auskunftsrecht (Art. 15 DSGVO):</strong> Sie
            können Auskunft über Ihre gespeicherten Daten verlangen.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Berichtigung (Art. 16 DSGVO):</strong> Sie
            können die Berichtigung unrichtiger Daten verlangen.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Löschung (Art. 17 DSGVO):</strong> Sie können
            die Löschung Ihrer Daten verlangen, soweit keine gesetzlichen
            Aufbewahrungspflichten entgegenstehen.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Einschränkung (Art. 18 DSGVO):</strong> Sie
            können die Einschränkung der Verarbeitung verlangen.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Datenübertragbarkeit (Art. 20 DSGVO):</strong>{" "}
            Sie können Ihre Daten in einem gängigen Format erhalten.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Widerspruch (Art. 21 DSGVO):</strong> Sie
            können der Verarbeitung Ihrer Daten widersprechen.
          </li>
          <li style={{ marginBottom: "6px" }}>
            <strong style={{ color: "#b0c8e0" }}>Beschwerderecht:</strong> Sie haben das Recht,
            sich bei einer Aufsichtsbehörde zu beschweren.
          </li>
        </ul>
      </section>

      {/* Cookies */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          7. Cookies
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Unsere Plattform verwendet Cookies und ähnliche Technologien. Cookies sind kleine
          Textdateien, die auf Ihrem Endgerät gespeichert werden.
        </p>
        <p style={{ marginBottom: "12px" }}>
          <strong style={{ color: "#b0c8e0" }}>Notwendige Cookies:</strong> Diese sind für den
          Betrieb der Plattform erforderlich (z. B. Session-Cookies, Authentifizierung) und können
          nicht deaktiviert werden.
        </p>
        <p style={{ marginBottom: "12px" }}>
          <strong style={{ color: "#b0c8e0" }}>Analyse-Cookies:</strong> Diese helfen uns, die
          Nutzung der Plattform zu verstehen und zu verbessern. Sie werden nur mit Ihrer
          Einwilligung gesetzt.
        </p>
        <p>
          Sie können Ihre Cookie-Einstellungen jederzeit über die Cookie-Einstellungen in der
          Fußzeile der Plattform anpassen oder Cookies in Ihren Browsereinstellungen
          deaktivieren.
        </p>
      </section>

      {/* Kontakt */}
      <section style={{ marginBottom: "36px" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          8. Kontakt
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Bei Fragen zum Datenschutz oder zur Ausübung Ihrer Rechte wenden Sie sich bitte an:
        </p>
        <p style={{ marginBottom: "4px" }}>Skillomat GmbH - Datenschutzbeauftragter</p>
        <p style={{ marginBottom: "4px" }}>Musterstraße 42, 10115 Berlin</p>
        <p>
          E-Mail:{" "}
          <a href="mailto:datenschutz@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            datenschutz@skillomat.de
          </a>
        </p>
      </section>
    </div>
  );
}
