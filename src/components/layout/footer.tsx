import Link from "next/link";

const footerLinks = {
  games: [
    { href: "/lobby", label: "Alle Spiele" },
    { href: "/lobby?filter=new", label: "Neue Spiele" },
    { href: "/lobby?filter=popular", label: "Beliebte Spiele" },
    { href: "/leaderboard", label: "Rangliste" },
  ],
  company: [
    { href: "/about", label: "Über uns" },
    { href: "/careers", label: "Karriere" },
    { href: "/press", label: "Presse" },
    { href: "/contact", label: "Kontakt" },
  ],
  legal: [
    { href: "/terms", label: "AGB" },
    { href: "/privacy", label: "Datenschutz" },
    { href: "/responsible-gaming", label: "Verantwortungsvolles Spielen" },
    { href: "/imprint", label: "Impressum" },
  ],
  support: [
    { href: "/faq", label: "FAQ" },
    { href: "/support", label: "Support" },
    { href: "/rules", label: "Spielregeln" },
    { href: "/fairness", label: "Fairness" },
  ],
};

const paymentMethods = [
  { name: "Visa", icon: "VISA" },
  { name: "Mastercard", icon: "MC" },
  { name: "Apple Pay", icon: "APPLE" },
  { name: "Google Pay", icon: "GPAY" },
  { name: "Stripe", icon: "STRIPE" },
];

export function Footer() {
  return (
    <footer className="bg-background-secondary border-t border-border">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <span className="font-barlow-condensed text-2xl font-black text-white tracking-wider">
                SKILLER<span className="text-accent">1</span>
              </span>
            </Link>
            <p className="text-sm text-muted mb-4">
              Die Skill-Gaming Plattform für echte Wettkämpfe. Nur Können zählt.
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-background-tertiary rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-card-hover transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-background-tertiary rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-card-hover transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-background-tertiary rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-card-hover transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="font-barlow-condensed font-bold uppercase tracking-wide text-white mb-4">Spiele</h4>
            <ul className="space-y-2">
              {footerLinks.games.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-barlow-condensed font-bold uppercase tracking-wide text-white mb-4">Unternehmen</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-barlow-condensed font-bold uppercase tracking-wide text-white mb-4">Rechtliches</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-barlow-condensed font-bold uppercase tracking-wide text-white mb-4">Support</h4>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="text-sm text-muted">Sichere Zahlungsmethoden:</span>
            {paymentMethods.map((method) => (
              <div
                key={method.name}
                className="px-4 py-2 bg-background-tertiary rounded text-xs font-bold text-muted-light"
              >
                {method.icon}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted text-center md:text-left">
              &copy; {new Date().getFullYear()} Skiller1. Alle Rechte vorbehalten.
            </p>

            <p className="text-xs text-muted text-center max-w-2xl">
              Skiller1 ist eine Skill-Gaming-Plattform. Alle Spiele sind reine Geschicklichkeitsspiele und kein Glücksspiel.
              Spieler müssen mindestens 18 Jahre alt sein und eine KYC-Verifizierung abschließen, um um echtes Geld zu spielen.
            </p>

            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-background-tertiary rounded text-xs font-bold text-muted">18+</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
