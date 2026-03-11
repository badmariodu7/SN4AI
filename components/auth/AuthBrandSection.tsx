import { LogoR } from "@/components/LogoR";

const checkIcon = (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
      clipRule="evenodd"
    />
  </svg>
);

export function AuthBrandSection() {
  const backgroundPattern =
    "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";

  return (
    <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-slate-600/20" />
      <div
        className="absolute inset-0 opacity-20"
        style={{ backgroundImage: `url("${backgroundPattern}")` }}
      />

      <div className="relative z-10 flex flex-col justify-center px-12 py-16 text-white">
        <div className="mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-4 shrink-0">
              <LogoR size={32} />
            </div>
            <h1 className="text-2xl font-bold">RStatEval</h1>
          </div>
          <h2 className="text-2xl font-bold mb-6 leading-tight">
            Plateforme d&apos;évaluation en programmation R
          </h2>
          <p className="text-xl text-slate-300 mb-8 leading-relaxed">
            Évaluez les compétences en R et en statistiques pour l&apos;enseignement supérieur.
            Créez des évaluations, suivez les résultats et analysez les performances.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 text-white">
              {checkIcon}
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Évaluations R et statistiques</h3>
              <p className="text-slate-300">
                Questions de code R, analyses statistiques et visualisations pour vos cours.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-slate-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 text-white">
              {checkIcon}
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Correction automatique</h3>
              <p className="text-slate-300">
                Exécution sécurisée du code R et feedback immédiat pour les étudiants.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1 text-white">
              {checkIcon}
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Rapports détaillés</h3>
              <p className="text-slate-300">
                Export des résultats, statistiques par question et suivi des progressions.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-20 right-20 w-32 h-32 bg-blue-500/10 rounded-full blur-xl" />
      <div className="absolute bottom-20 left-20 w-40 h-40 bg-slate-500/10 rounded-full blur-xl" />
    </div>
  );
}
