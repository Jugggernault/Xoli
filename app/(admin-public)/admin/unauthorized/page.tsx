import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center">
      <ShieldOff className="h-12 w-12 text-destructive" />
      <h1 className="text-2xl font-semibold">Accès refusé</h1>
      <p className="text-muted-foreground max-w-sm">
        Votre compte n&apos;est pas enregistré comme administrateur plateforme Xoli.
      </p>
      <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
        Retour à la connexion
      </Link>
    </div>
  );
}
