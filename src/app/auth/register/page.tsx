"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    // Clear error when user types
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (formData.username.length < 3) {
      newErrors.username = "Username muss mindestens 3 Zeichen haben";
    }
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = "Nur Buchstaben, Zahlen und Unterstriche erlaubt";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Ungültige E-Mail-Adresse";
    }
    if (formData.password.length < 8) {
      newErrors.password = "Passwort muss mindestens 8 Zeichen haben";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwörter stimmen nicht überein";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ submit: data.error || "Registrierung fehlgeschlagen" });
      } else {
        router.push("/auth/login?registered=true");
      }
    } catch {
      setErrors({ submit: "Ein Fehler ist aufgetreten" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-barlow-condensed font-bold mb-2">Account erstellen</h1>
          <p className="text-muted">Registriere dich und starte dein erstes Duell</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.submit && (
            <div className="bg-error/10 border border-error text-error text-sm p-3">
              {errors.submit}
            </div>
          )}

          <Input
            id="username"
            name="username"
            label="Username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            placeholder="dein_username"
            error={errors.username}
            required
          />

          <Input
            id="email"
            name="email"
            label="E-Mail"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="deine@email.de"
            error={errors.email}
            required
          />

          <Input
            id="password"
            name="password"
            label="Passwort"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            error={errors.password}
            required
          />

          <Input
            id="confirmPassword"
            name="confirmPassword"
            label="Passwort bestätigen"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            error={errors.confirmPassword}
            required
          />

          <label className="flex items-start gap-2 text-sm text-muted">
            <input type="checkbox" className="accent-accent mt-1" required />
            <span>
              Ich bin mindestens 18 Jahre alt und akzeptiere die{" "}
              <Link href="/terms" className="text-accent hover:underline">
                AGB
              </Link>{" "}
              und{" "}
              <Link href="/privacy" className="text-accent hover:underline">
                Datenschutzerklärung
              </Link>
            </span>
          </label>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Wird erstellt..." : "Registrieren"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted">
          Bereits registriert?{" "}
          <Link href="/auth/login" className="text-accent hover:underline">
            Jetzt anmelden
          </Link>
        </div>
      </Card>
    </div>
  );
}
