"use client";

import { useLang } from "@/context/language-context";

const content = {
  de: {
    title: "Spielregeln",
    subtitle: "Fairness, Transparenz und Sicherheit stehen bei Skillomat an erster Stelle.",
    sections: [
      {
        title: "1. Kein Glücksspiel",
        text: "Skillomat ist eine Skill-Gaming-Plattform. Alle Spiele basieren ausschließlich auf Geschicklichkeit, Reaktionsfähigkeit und strategischem Denken. Es handelt sich nicht um Glücksspiel. Der bessere Spieler gewinnt — immer.",
      },
      {
        title: "2. Fair Play",
        text: "Jeder Spieler muss fair spielen. Die Nutzung von Bots, Makros, Auto-Clickern, Skripten oder sonstiger Software, die einen unfairen Vorteil verschafft, ist strengstens untersagt. Verstöße führen zur sofortigen Sperrung des Kontos und zum Verlust des Guthabens.",
      },
      {
        title: "3. Ein Konto pro Person",
        text: "Jeder Nutzer darf nur ein einziges Konto besitzen. Das Erstellen mehrerer Konten (Multi-Accounting) ist verboten. Dies dient der Fairness und verhindert Missbrauch wie Absprachen oder das Ausnutzen von Bonusaktionen.",
      },
      {
        title: "4. Altersgrenze",
        text: "Die Nutzung von Skillomat ist ausschließlich Personen ab 18 Jahren gestattet. Wir behalten uns das Recht vor, eine Altersverifikation durchzuführen. Minderjährige, die ein Konto erstellen, werden dauerhaft gesperrt.",
      },
      {
        title: "5. Absprachen und Manipulation",
        text: "Jede Form von Absprache zwischen Spielern, absichtliches Verlieren oder Ergebnis-Manipulation ist untersagt. Unser Anti-Cheat-System überwacht Spielmuster, Verbindungsdaten und Ergebnisse auf verdächtige Aktivitäten.",
      },
      {
        title: "6. Verbindungsabbrüche",
        text: "Bei einem Verbindungsabbruch während eines Spiels wird eine kurze Reconnect-Zeit gewährt. Kann die Verbindung nicht wiederhergestellt werden, wird das Spiel nach den geltenden Regeln abgeschlossen. Wiederholte absichtliche Verbindungsabbrüche werden als Manipulation gewertet.",
      },
      {
        title: "7. Einsätze und Gewinne",
        text: "Alle Einsätze werden vor Spielbeginn als Hold reserviert. Der Gewinner erhält den Einsatz beider Spieler abzüglich einer Plattformgebühr von 5%. Auszahlungen erfolgen auf das Wallet-Guthaben und können von dort abgehoben werden.",
      },
      {
        title: "8. Streitfälle",
        text: "Bei Unstimmigkeiten über ein Spielergebnis kann innerhalb von 24 Stunden ein Dispute eröffnet werden. Unser Team prüft den Fall anhand der gespeicherten Spieldaten und trifft eine endgültige Entscheidung.",
      },
      {
        title: "9. Kontosperrung",
        text: "Skillomat behält sich das Recht vor, Konten bei Regelverstößen vorübergehend oder dauerhaft zu sperren. Dazu zählen: Cheating, Multi-Accounting, Minderjährigkeit, Zahlungsbetrug oder jegliches Verhalten, das die Plattform oder andere Spieler schädigt.",
      },
      {
        title: "10. Änderungen der Regeln",
        text: "Diese Regeln können jederzeit angepasst werden. Spieler werden über wesentliche Änderungen informiert. Die Nutzung der Plattform nach Änderungen gilt als Zustimmung zu den aktualisierten Regeln.",
      },
    ],
  },
  en: {
    title: "Game Rules",
    subtitle: "Fairness, transparency, and security are our top priorities at Skillomat.",
    sections: [
      {
        title: "1. Not Gambling",
        text: "Skillomat is a skill-gaming platform. All games are based exclusively on skill, reaction time, and strategic thinking. This is not gambling. The better player wins — always.",
      },
      {
        title: "2. Fair Play",
        text: "Every player must play fairly. The use of bots, macros, auto-clickers, scripts, or any software that provides an unfair advantage is strictly prohibited. Violations result in immediate account suspension and forfeiture of balance.",
      },
      {
        title: "3. One Account Per Person",
        text: "Each user may only have one account. Creating multiple accounts (multi-accounting) is prohibited. This ensures fairness and prevents abuse such as collusion or bonus exploitation.",
      },
      {
        title: "4. Age Restriction",
        text: "Skillomat is exclusively available to persons aged 18 and older. We reserve the right to conduct age verification. Minors who create an account will be permanently banned.",
      },
      {
        title: "5. Collusion and Manipulation",
        text: "Any form of collusion between players, intentional losing, or result manipulation is prohibited. Our anti-cheat system monitors gameplay patterns, connection data, and results for suspicious activity.",
      },
      {
        title: "6. Disconnections",
        text: "In case of a disconnect during a game, a short reconnection window is granted. If the connection cannot be restored, the game is resolved according to the applicable rules. Repeated intentional disconnects are treated as manipulation.",
      },
      {
        title: "7. Wagers and Winnings",
        text: "All wagers are reserved as holds before the game starts. The winner receives both players' wagers minus a 5% platform fee. Payouts go to the wallet balance and can be withdrawn from there.",
      },
      {
        title: "8. Disputes",
        text: "In case of disagreement about a game result, a dispute can be opened within 24 hours. Our team reviews the case using stored game data and makes a final decision.",
      },
      {
        title: "9. Account Suspension",
        text: "Skillomat reserves the right to temporarily or permanently suspend accounts for rule violations. This includes: cheating, multi-accounting, underage use, payment fraud, or any behavior that harms the platform or other players.",
      },
      {
        title: "10. Rule Changes",
        text: "These rules may be updated at any time. Players will be notified of significant changes. Continued use of the platform after changes constitutes acceptance of the updated rules.",
      },
    ],
  },
};

export default function RegelnPage() {
  const { lang } = useLang();
  const c = lang === "de" ? content.de : content.en;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 0" }}>
      <h1 style={{ fontSize: "36px", fontWeight: 900, color: "#fff", marginBottom: "12px", fontFamily: "var(--font-barlow-condensed)" }}>
        {c.title}
      </h1>
      <p style={{ fontSize: "15px", color: "#6b8aaa", lineHeight: 1.7, marginBottom: "40px" }}>
        {c.subtitle}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
        {c.sections.map((section, i) => (
          <div
            key={i}
            style={{
              padding: "24px 0",
              borderBottom: i < c.sections.length - 1 ? "1px solid #1e3a5f" : "none",
            }}
          >
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#fff", marginBottom: "10px" }}>
              {section.title}
            </h2>
            <p style={{ fontSize: "15px", color: "#8aa4c0", lineHeight: 1.7 }}>
              {section.text}
            </p>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div style={{
        marginTop: "40px",
        padding: "20px 24px",
        background: "rgba(0,200,255,0.05)",
        border: "1px solid rgba(0,200,255,0.12)",
        borderRadius: "12px",
        fontSize: "13px",
        color: "#6b8aaa",
        lineHeight: 1.7,
      }}>
        {lang === "de"
          ? "Bei Fragen zu den Spielregeln wende dich an unseren Support. Wir helfen dir gerne weiter."
          : "If you have questions about the game rules, please contact our support team. We're happy to help."}
      </div>
    </div>
  );
}
