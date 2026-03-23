"use client";

import Link from "next/link";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

export function Footer() {
  const { lang } = useLang();
  const text = t[lang];

  const links = [
    { label: text.terms, href: "/agb" },
    { label: text.privacy, href: "/datenschutz" },
    { label: text.imprint, href: "/impressum" },
    { label: text.responsible, href: "/responsible" },
    { label: text.support, href: "/support" },
    { label: text.faq, href: "/faq" },
  ];

  return (
    <footer
      className="footer-full-width md:!pb-6"
      style={{
        background: "#070f1a",
        borderTop: "1px solid #1e3a5f",
        padding: "24px 16px",
        paddingBottom: "100px",
        marginTop: "48px",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        {/* Logo */}
        <div
          className="font-barlow-condensed"
          style={{
            color: "#fff",
            fontWeight: 900,
            fontSize: "18px",
            letterSpacing: "2px",
          }}
        >
          SKILLOMAT
        </div>

        {/* Links */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px 20px",
          }}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                color: "#4a6080",
                fontSize: "12px",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Legal Text */}
        <p
          style={{
            color: "#2a3a4a",
            fontSize: "11px",
            textAlign: "center",
            maxWidth: "600px",
            lineHeight: "1.6",
          }}
        >
          {text.footerLegal}
        </p>

        {/* Copyright */}
        <p style={{ color: "#1e2a3a", fontSize: "11px" }}>
          {text.footerCopyright}
        </p>
      </div>
    </footer>
  );
}
