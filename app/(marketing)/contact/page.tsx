"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, PhoneCall } from "lucide-react";
import { CheckIcon } from "@/components/ui/check";
import { MessageSquareIcon } from "@/components/ui/message-square";
import Link from "next/link";
import { toast } from "sonner";

export default function ContactPage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    budget: "",
    message: "",
    source: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Une erreur est survenue, veuillez réessayer.");
        return;
      }
      setSent(true);
      toast.success("Demande envoyée ! Nous vous répondrons sous 24h ouvrées.");
    } catch {
      toast.error("Impossible d'envoyer le formulaire. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="container mx-auto py-24 px-4 sm:px-6 lg:px-8 max-w-7xl">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">
          Accueil
        </Link>
        <span>/</span>
        <span className="text-foreground">Contact</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
        {/* Left Side: Information */}
        <div className="flex flex-col">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-12">
            Contactez-nous
          </h1>

          <div className="space-y-6 mb-16">
            {[
              "Partagez vos objectifs et besoins de support WhatsApp",
              "Recevez une proposition adaptée à votre PME",
              "Planifiez une consultation stratégique gratuite",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="shrink-0 w-5 h-5 rounded-full bg-foreground/10 flex items-center justify-center">
                  <CheckIcon size={12} />
                </div>
                <span className="text-lg font-medium">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto">
            <p className="text-sm font-bold text-muted-foreground mb-10 text-balance">
              Xoli permet aux PME d'automatiser leur support client 24/7 via la
              Knowledge Base (PDF, DOCX) et des flows intelligents.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4 p-3 -mx-3 rounded-xl transition-colors duration-150 hover:bg-muted/40">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Mail className="size-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Email</h3>
                  <p className="text-muted-foreground">support@xoli.chat</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-3 -mx-3 rounded-xl transition-colors duration-150 hover:bg-muted/40">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <MessageSquareIcon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">WhatsApp</h3>
                  <p className="text-muted-foreground">+229 01 00 00 00 00</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-3 -mx-3 rounded-xl transition-colors duration-150 hover:bg-muted/40">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <PhoneCall className="size-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Appel en direct</h3>
                  <p className="text-muted-foreground">
                    Lundi — Vendredi, 9h - 18h (GMT+1)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="bg-background border rounded-2xl p-8 shadow-sm">
          {sent ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-6 py-16">
              <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckIcon size={28} className="text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2">Demande envoyée !</h2>
                <p className="text-muted-foreground max-w-xs">
                  Merci {form.firstName}. Nous vous répondrons dans les 24h ouvrées.
                </p>
              </div>
            </div>
          ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="first-name">Prénom</Label>
                <Input
                  id="first-name"
                  placeholder="Alex"
                  className="bg-muted/30"
                  value={form.firstName}
                  onChange={set("firstName")}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Nom</Label>
                <Input
                  id="last-name"
                  placeholder="Smith"
                  className="bg-muted/30"
                  value={form.lastName}
                  onChange={set("lastName")}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email professionnel</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="alex.smith@entreprise.com"
                  className="bg-muted/30"
                  value={form.email}
                  onChange={set("email")}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget estimé</Label>
                <Select
                  value={form.budget}
                  onValueChange={(v) => setForm((f) => ({ ...f, budget: v ?? "" }))}
                >
                  <SelectTrigger id="budget" className="bg-muted/30">
                    <SelectValue placeholder="Sélectionnez une tranche" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      Starter (Inclusion docs/docs)
                    </SelectItem>
                    <SelectItem value="mid">Pro (Flows complexes)</SelectItem>
                    <SelectItem value="high">
                      Enterprise (Multi-locale)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Votre projet WhatsApp</Label>
              <Textarea
                id="message"
                placeholder="Décrivez vos besoins (FAQ, intégration paiement, flows...)"
                className="min-h-30 bg-muted/30 resize-none"
                value={form.message}
                onChange={set("message")}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Comment nous avez-vous connus ?</Label>
              <Input
                id="source"
                placeholder="Google / LinkedIn / Recommandation"
                className="bg-muted/30"
                value={form.source}
                onChange={set("source")}
              />
            </div>

            <Button size="lg" className="w-full h-12 text-base font-semibold" disabled={loading}>
              {loading ? "Envoi en cours…" : "Envoyer la demande"}
            </Button>

            <p className="text-center text-xs text-muted-foreground mt-4">
              En envoyant ce formulaire, vous acceptez notre{" "}
              <Link
                href="/privacy"
                className="underline hover:text-foreground underline-offset-4"
              >
                Politique de Confidentialité
              </Link>{" "}
              et nos{" "}
              <Link
                href="/terms"
                className="underline hover:text-foreground underline-offset-4"
              >
                Conditions d'Utilisation
              </Link>
            </p>
          </form>
          )}
        </div>
      </div>

      {/* Footer Section: FAQ & Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-32 border-t pt-16">
        <div className="space-y-4">
          <h3 className="text-xl font-bold uppercase tracking-tight">
            FAQ / Aide
          </h3>
          <p className="text-muted-foreground leading-relaxed max-w-md">
            Consultez notre collection de{" "}
            <Link
              href="/#faq"
              className="text-foreground font-medium underline underline-offset-4"
            >
              Questions Fréquentes
            </Link>{" "}
            sur l'intégration de la Knowledge Base et l'escalade vers agent.
          </p>
        </div>
      </div>
    </div>
  );
}
