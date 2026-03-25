import Link from "next/link";

export default function FAQPage() {
  const faqs = [
    {
      question: "Wie funktioniert Skillomat?",
      answer:
        "Skillomat ist eine Plattform fuer Geschicklichkeitsspiele, auf der du 1-gegen-1 gegen echte Gegner antrittst. Du waehlst ein Spiel, legst deinen Einsatz fest und spielst gegen einen Gegner mit dem gleichen Einsatz. Der Spieler mit dem besseren Ergebnis gewinnt den Pot abzueglich einer kleinen Servicegebuehr.",
    },
    {
      question: "Ist Skillomat Gluecksspiel?",
      answer:
        "Nein. Skillomat ist kein Gluecksspiel. Alle Spiele auf unserer Plattform sind Geschicklichkeitsspiele, bei denen das Ergebnis ueberwiegend von den Faehigkeiten, der Erfahrung und der Strategie des Spielers abhaengt - nicht vom Zufall.",
    },
    {
      question: "Wie zahle ich Geld ein?",
      answer:
        "Du kannst Geld ueber verschiedene Zahlungsmethoden einzahlen, darunter Bankueberweisung, Kreditkarte (Visa, Mastercard) und ausgewaehlte Online-Zahlungsdienste. Gehe dazu in deinen Wallet-Bereich und waehle Einzahlen. Der Mindesteinzahlungsbetrag liegt bei 5,00 EUR.",
    },
    {
      question: "Wie lange dauern Auszahlungen?",
      answer:
        "Auszahlungen werden in der Regel innerhalb von 1-3 Werktagen bearbeitet. Der Mindestbetrag fuer eine Auszahlung betraegt 10,00 EUR. Vor deiner ersten Auszahlung ist eine einmalige Identitaetsverifizierung (KYC) erforderlich.",
    },
    {
      question: "Was passiert bei einem Verbindungsabbruch?",
      answer:
        "Wenn deine Verbindung waehrend eines Spiels abbricht, versucht die Plattform automatisch, die Verbindung wiederherzustellen. Bei kurzen Unterbrechungen (unter 30 Sekunden) kannst du in der Regel weiterspielen. Bei laengeren Unterbrechungen kann das Spiel als aufgegeben gewertet werden. Bei technischen Problemen auf Serverseite werden die Einsaetze zurueckerstattet.",
    },
    {
      question: "Wie alt muss ich sein?",
      answer:
        "Du musst mindestens 18 Jahre alt sein, um Skillomat nutzen zu koennen. Bei der Registrierung musst du dein Geburtsdatum angeben. Vor der ersten Auszahlung fuehren wir eine Altersverifikation durch.",
    },
    {
      question: "Wie hoch ist die Servicegebuehr (Rake)?",
      answer:
        "Die Servicegebuehr variiert je nach Spiel und Einsatzhoehe und liegt in der Regel zwischen 5% und 15% des Gesamteinsatzes. Die genaue Gebuehr wird dir vor jedem Spiel transparent angezeigt.",
    },
    {
      question: "Kann ich Skillomat kostenlos ausprobieren?",
      answer:
        "Ja! Du kannst viele Spiele im Uebungsmodus spielen, ohne echtes Geld einzusetzen. So kannst du die Spiele kennenlernen und deine Faehigkeiten verbessern.",
    },
    {
      question: "Ist mein Geld sicher?",
      answer:
        "Ja. Alle Spielergelder werden auf separaten Treuhandkonten verwaltet und sind strikt vom operativen Geschaeft der Skillomat GmbH getrennt. Zudem setzen wir SSL-Verschluesselung und regelmaessige Sicherheitsaudits ein.",
    },
    {
      question: "Wie kann ich mein Konto loeschen?",
      answer:
        "Du kannst dein Konto jederzeit in den Kontoeinstellungen loeschen oder eine E-Mail an support@skillomat.com senden. Vor der Loeschung wird ein eventuell vorhandenes Guthaben auf dein hinterlegtes Bankkonto ausgezahlt.",
    },
  ];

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
        FAQ
      </h1>
      <p style={{ marginBottom: "40px", color: "#4a6a8a" }}>
        Hier findest du Antworten auf die wichtigsten Fragen rund um Skillomat.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {faqs.map((faq, index) => (
          <details
            key={index}
            style={{
              background: "#162a45",
              border: "1px solid #1e3a5f",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            <summary
              style={{
                color: "#fff",
                fontWeight: 700,
                fontSize: "16px",
                padding: "20px 24px",
                cursor: "pointer",
                listStyle: "none",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {faq.question}
            </summary>
            <div
              style={{
                padding: "0 24px 20px",
                borderTop: "1px solid #1e3a5f",
                paddingTop: "16px",
              }}
            >
              <p>{faq.answer}</p>
            </div>
          </details>
        ))}
      </div>

      <div
        style={{
          marginTop: "48px",
          background: "#162a45",
          border: "1px solid #1e3a5f",
          borderRadius: "10px",
          padding: "32px",
          textAlign: "center",
        }}
      >
        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "20px", marginBottom: "12px" }}>
          Deine Frage war nicht dabei?
        </h2>
        <p style={{ marginBottom: "20px" }}>
          Unser Support-Team hilft dir gerne weiter.
        </p>
        <Link
          href="/support"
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
          Support kontaktieren
        </Link>
      </div>
    </div>
  );
}
