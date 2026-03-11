import Link from "next/link";
import { LogoR } from "@/components/LogoR";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white relative">
      <SiteHeader />
      <div className="fixed inset-0 z-0 bg-grid-pattern opacity-40 pointer-events-none" aria-hidden />
      <main className="flex-1 relative z-10 pt-24 pb-16 sm:pt-28 sm:pb-24">
        {/* Hero — grille, pastille, animate-in */}
        <section className="container max-w-4xl px-6 sm:px-8 md:px-12">
          <div className="flex flex-col gap-8 sm:gap-10 border-l-2 border-slate-200 pl-8 sm:pl-10 md:pl-14 relative">
            <div className="absolute -left-[5px] top-0 w-[9px] h-[9px] bg-white border border-slate-200 rounded-sm" aria-hidden />
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full w-fit text-[10px] uppercase font-medium text-blue-600 tracking-wide animate-in animate-in-delay-1">
              Évaluation en R
            </div>
            <div className="flex items-center gap-4 animate-in animate-in-delay-2">
              <LogoR size={48} />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-900 tracking-tight">
                RStatEval
              </h1>
            </div>
            <p className="text-xl sm:text-2xl text-slate-600 font-normal max-w-2xl leading-relaxed animate-in animate-in-delay-2">
              Plateforme intelligente d&apos;évaluation en programmation avec R
            </p>
            <p className="text-base text-slate-500 leading-relaxed max-w-xl animate-in animate-in-delay-2">
              Bienvenue sur la plateforme d&apos;évaluation en R. Créez et passez des évaluations équitables, avec un retour personnalisé pour progresser.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-6 animate-in animate-in-delay-3">
              <div className="p-[1px] rounded-md bg-gradient-to-r from-blue-600 to-blue-700 shadow-sm w-full sm:w-auto">
                <Button asChild size="lg" className="w-full rounded-[calc(0.5rem-1px)] bg-blue-600 hover:bg-blue-700 border-0">
                  <Link href="/dashboard">Espace enseignant</Link>
                </Button>
              </div>
              <div className="p-[1px] rounded-md bg-gradient-to-b from-neutral-200 to-neutral-300 w-full sm:w-auto shadow-sm hover:from-neutral-300 hover:to-neutral-400 transition-all duration-300">
                <Button asChild variant="outline" size="lg" className="w-full rounded-[calc(0.5rem-1px)] border-0 bg-white hover:bg-slate-50">
                  <Link href="/access">Accès étudiant</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* À propos — label avec point bleu */}
        <section className="border-t border-slate-200 bg-slate-50/50 mt-20 sm:mt-28">
          <div className="container max-w-3xl px-6 sm:px-8 md:px-12 py-16 md:py-24">
            <h2 className="text-[10px] font-mono text-blue-600 uppercase tracking-widest mb-6 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-blue-500" aria-hidden />
              À propos de RStatEval
            </h2>
            <p className="text-lg leading-relaxed text-slate-800 mb-8">
              RStatEval est une plateforme dédiée à l&apos;évaluation des compétences en
              programmation avec R et en statistiques, pour l&apos;enseignement supérieur.
              Elle permet aux enseignants de créer des évaluations adaptées et aux
              étudiants de passer des épreuves dans des conditions équitables, avec un
              retour personnalisé pour progresser.
            </p>
            <h3 className="text-base font-semibold text-slate-900 tracking-tight mb-2">Pour les étudiants</h3>
            <p className="text-sm leading-relaxed text-slate-600 mb-8">
              Accédez à vos évaluations via un code fourni par votre enseignant.
              Répondez aux questions (QCM, code à compléter, etc.) dans un environnement
              clair et chronométré. Consultez vos résultats et les explications pour
              améliorer votre maîtrise de R.
            </p>
            <h3 className="text-base font-semibold text-slate-900 tracking-tight mb-2">Pour les enseignants</h3>
            <p className="text-sm leading-relaxed text-slate-600 mb-8">
              Créez des évaluations à partir d&apos;une banque de questions, paramétrez la
              durée et les options (randomisation, feedback). Suivez les résultats en
              temps réel et exportez les notes.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              Équité, feedback et progression sont au cœur de la plateforme.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
