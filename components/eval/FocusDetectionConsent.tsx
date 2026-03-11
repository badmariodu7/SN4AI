"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface FocusDetectionConsentProps {
  onAccept: () => void;
  onDecline?: () => void;
}

/**
 * RGPD: disclosure and consent for focus/visibility monitoring (anti-cheat).
 * PRD 4.5: "La surveillance comportementale doit être explicitement mentionnée et acceptée par l'étudiant."
 */
export function FocusDetectionConsent({
  onAccept,
  onDecline,
}: FocusDetectionConsentProps) {
  const [accepted, setAccepted] = useState(false);

  function handleAccept() {
    if (!accepted) return;
    onAccept();
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Information sur la surveillance de l&apos;évaluation</CardTitle>
        <CardDescription>
          Conformément au règlement de l&apos;évaluation et à la protection des données (RGPD), nous vous informons de ce qui suit avant de commencer.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm">
          <strong>Détection de perte de focus :</strong> cette plateforme enregistre les moments où vous quittez la fenêtre ou l&apos;onglet de l&apos;évaluation (changement d&apos;onglet, minimisation, etc.). Ces données sont utilisées uniquement pour assurer l&apos;intégrité de l&apos;évaluation et peuvent être communiquées à votre enseignant. Elles sont conservées de manière sécurisée et supprimées après 6 mois.
        </p>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span className="text-sm">
            J&apos;ai lu cette information et j&apos;accepte que ma navigation (perte de focus) soit enregistrée pendant cette évaluation.
          </span>
        </label>
        <div className="flex gap-2">
          <Button onClick={handleAccept} disabled={!accepted}>
            Accepter et continuer
          </Button>
          {onDecline && (
            <Button variant="outline" onClick={onDecline}>
            Refuser
          </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
