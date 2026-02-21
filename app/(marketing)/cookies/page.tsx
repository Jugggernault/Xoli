export default function CookiesPage() {
  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Politique de Cookies</h1>
        <p className="text-muted-foreground">Dernière mise à jour : {new Date().toLocaleDateString()}</p>
      </div>
      
      <div className="prose prose-slate dark:prose-invert max-w-none">
        <p>
          Cette politique de cookies explique comment Xoli utilise les cookies et technologies similaires pour vous reconnaître lorsque vous visitez notre site web.
        </p>
        
        <h2>Qu'est-ce qu'un cookie ?</h2>
        <p>
          Les cookies sont de petits fichiers de données placés sur votre ordinateur ou appareil mobile lorsque vous visitez un site web. Ils sont largement utilisés par les propriétaires de sites web pour faire fonctionner leurs sites, ou pour les faire fonctionner plus efficacement, ainsi que pour fournir des informations de reporting.
        </p>

        <h2>Pourquoi utilisons-nous des cookies ?</h2>
        <p>
          Nous utilisons des cookies propriétaires et tiers pour plusieurs raisons. Certains cookies sont nécessaires pour des raisons techniques afin que notre site web fonctionne, et nous les appelons cookies "essentiels" ou "strictement nécessaires".
        </p>

        {/* Add more sections as needed */}
      </div>
    </div>
  )
}
