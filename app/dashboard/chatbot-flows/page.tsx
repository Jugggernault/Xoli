'use client'

import dynamic from 'next/dynamic';
import { DashboardLayout } from "@/components/dashboard-layout";

// Import dynamique du composant adapté au dashboard
const DashboardWhatsAppFlowsBuilder = dynamic(
  () => import('./flows/components/DashboardWhatsAppFlowsBuilder'),
  { ssr: false }
);

export default function ChatbotFlowsPage() {
  return (
    <DashboardLayout>
      {/* Le composant occupe maintenant tout l'espace disponible dans le layout */}
      <div className="h-full w-full">
        <DashboardWhatsAppFlowsBuilder />
      </div>
    </DashboardLayout>
  );
}
