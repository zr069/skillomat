export default function AGBPage() {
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
        Allgemeine Geschäftsbedingungen
      </h1>
      <p style={{ marginBottom: "40px", color: "#4a6a8a" }}>
        Stand: 01. März 2026 - Devory IT GmbH
      </p>

      {/* §1 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 1 Geltungsbereich
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der Plattform
          "Skillomat" (im Folgenden "Plattform"), betrieben von der Devory IT GmbH mit Sitz in
          Frankfurter Straße 84, 65779 Kelkheim (Taunus), Germany. Die Plattform ermöglicht registrierten Nutzern die Teilnahme an
          Geschicklichkeitsspielen im Wettbewerbsformat gegen andere Nutzer.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Mit der Registrierung und Nutzung der Plattform akzeptiert der Nutzer diese AGB in
          ihrer jeweils gültigen Fassung. Abweichende Bedingungen des Nutzers werden nicht
          anerkannt, es sei denn, die Devory IT GmbH stimmt ihrer Geltung ausdrücklich
          schriftlich zu.
        </p>
        <p>
          Die Plattform richtet sich ausschließlich an Personen, die das 18. Lebensjahr vollendet
          haben und ihren Wohnsitz in der Bundesrepublik Deutschland haben.
        </p>
      </section>

      {/* §2 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 2 Registrierung und Nutzerkonto
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Die Nutzung der Plattform setzt eine Registrierung voraus. Bei der Registrierung ist der
          Nutzer verpflichtet, wahrheitsgemäße und vollständige Angaben zu machen. Jeder Nutzer
          darf nur ein Konto anlegen. Mehrfachkonten (Multiaccounting) sind untersagt und führen
          zur sofortigen Sperrung aller betroffenen Konten.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Der Nutzer ist verpflichtet, seine Zugangsdaten vertraulich zu behandeln und vor dem
          Zugriff Dritter zu schützen. Bei Verdacht auf unbefugte Nutzung des Kontos ist die
          Devory IT GmbH unverzüglich zu informieren.
        </p>
        <p>
          Die Devory IT GmbH behält sich das Recht vor, eine Identitätsverifizierung (KYC) zu
          verlangen, bevor Auszahlungen vorgenommen werden. Dies kann die Vorlage eines gültigen
          Ausweisdokuments sowie eines Adressnachweises umfassen.
        </p>
      </section>

      {/* §3 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 3 Spielregeln und Fairness
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Bei Skillomat handelt es sich um eine Plattform für Geschicklichkeitsspiele, bei denen
          das Ergebnis überwiegend von den Fähigkeiten des Spielers abhängt. Die spezifischen
          Regeln für jedes Spiel werden auf der jeweiligen Spielseite dargestellt und sind
          Bestandteil dieser AGB.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Jede Form von Betrug, Manipulation, Absprache mit dem Gegner (Collusion) oder der
          Einsatz unerlaubter Hilfsmittel (z. B. Bots, Skripte, automatisierte Tools) ist strengstens
          untersagt. Bei Verstößen behält sich die Devory IT GmbH vor, Gewinne einzubehalten,
          Konten zu sperren und rechtliche Schritte einzuleiten.
        </p>
        <p>
          Alle Spiele werden serverseitig überwacht. Die Plattform setzt Anti-Cheat-Mechanismen
          ein, um ein faires Spielerlebnis für alle Teilnehmer zu gewährleisten.
        </p>
      </section>

      {/* §4 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 4 Einsätze und Gewinne
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Die Teilnahme an Spielen kann einen Einsatz erfordern. Die Höhe des Einsatzes wird vor
          Spielbeginn klar angezeigt und muss vom Nutzer bestätigt werden. Mit der Bestätigung
          wird der Einsatz vom Guthaben des Nutzers abgebucht.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Die Devory IT GmbH erhebt eine Servicegebühr (Rake) auf jeden Einsatz. Die Höhe der
          Gebühr wird transparent vor Spielbeginn ausgewiesen und beträgt in der Regel zwischen
          5 % und 15 % des Gesamteinsatzes.
        </p>
        <p>
          Gewinne werden dem Nutzerkonto nach Abschluss des Spiels und Bestätigung des
          Ergebnisses gutgeschrieben. Im Falle eines Unentschiedens wird der Einsatz
          abzüglich der Servicegebühr zurückerstattet, sofern die jeweiligen Spielregeln
          nichts anderes vorsehen.
        </p>
      </section>

      {/* §5 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 5 Auszahlungen
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Auszahlungen können ab einem Mindestbetrag von 10,00 EUR angefordert werden. Die
          Bearbeitung erfolgt in der Regel innerhalb von 1-3 Werktagen nach Eingang des
          Auszahlungsantrags.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Vor der ersten Auszahlung ist eine Identitätsverifizierung erforderlich. Die Skillomat
          GmbH behält sich vor, zusätzliche Nachweise anzufordern, um Geldwäsche und Betrug zu
          verhindern.
        </p>
        <p>
          Auszahlungen erfolgen auf das vom Nutzer hinterlegte Bankkonto oder über die
          ursprünglich verwendete Einzahlungsmethode. Die Devory IT GmbH übernimmt keine
          Haftung für Verzögerungen, die durch Drittanbieter (z. B. Banken, Zahlungsdienstleister)
          verursacht werden.
        </p>
      </section>

      {/* §6 */}
      <section style={{ marginBottom: "36px", paddingBottom: "36px", borderBottom: "1px solid #1e3a5f" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 6 Haftung
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Die Devory IT GmbH haftet unbeschränkt für Schäden aus der Verletzung des Lebens, des
          Körpers oder der Gesundheit sowie für Schäden, die auf einer vorsätzlichen oder grob
          fahrlässigen Pflichtverletzung beruhen.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Im Übrigen ist die Haftung der Devory IT GmbH auf den typischerweise vorhersehbaren
          Schaden beschränkt. Die Haftung für entgangenen Gewinn, mittelbare Schäden und
          Folgeschäden ist ausgeschlossen, soweit gesetzlich zulässig.
        </p>
        <p>
          Die Devory IT GmbH übernimmt keine Garantie für die ununterbrochene Verfügbarkeit der
          Plattform. Kurzfristige Wartungsarbeiten und technische Störungen begründen keinen
          Anspruch auf Schadensersatz, sofern die Plattform zumutbare Maßnahmen zur
          Minimierung von Ausfallzeiten ergreift.
        </p>
      </section>

      {/* §7 */}
      <section style={{ marginBottom: "36px" }}>
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "14px" }}>
          § 7 Kündigung und Kontolöschung
        </h2>
        <p style={{ marginBottom: "12px" }}>
          Der Nutzer kann sein Konto jederzeit ohne Angabe von Gründen kündigen. Die Kündigung
          kann über die Kontoeinstellungen oder per E-Mail an{" "}
          <a href="mailto:support@skillomat.de" style={{ color: "#00c8ff", textDecoration: "none" }}>
            support@skillomat.de
          </a>{" "}
          erfolgen.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Bei Kündigung wird ein vorhandenes Guthaben innerhalb von 14 Tagen auf das vom Nutzer
          hinterlegte Konto ausgezahlt, sofern die Verifizierungsanforderungen erfüllt sind und
          keine offenen Streitigkeiten bestehen.
        </p>
        <p style={{ marginBottom: "12px" }}>
          Die Devory IT GmbH behält sich das Recht vor, Nutzerkonten bei Verstoß gegen diese AGB
          sofort und ohne Vorankündigung zu sperren oder zu löschen. In solchen Fällen können
          Guthaben eingefroren und Gewinne einbehalten werden.
        </p>
        <p>
          Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist Berlin, soweit
          gesetzlich zulässig.
        </p>
      </section>
    </div>
  );
}
