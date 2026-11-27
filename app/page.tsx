import NewsletterForm from "../Components/NewsletterForm";
import SiteFooter from "../Components/SiteFooter";

export default function Home() {
  return (
    <>
      <main>
        <section className="hero-section" aria-labelledby="headline">
          <div className="contenedor hero-content">
            <div className="offer">
              <p className="hero-eyebrow">ACCESO INMEDIATO · 100 % GRATIS</p>
              <div className="hero-copy">
                <h1 className="titulo-h1" id="headline">
                  <span className="hero-copy-line">Accede al paso a paso que me ha</span>
                  <span className="hero-copy-line">
                    permitido ganar <span className="resaltado-azul-pastel">4.000 € al mes estables</span>
                  </span>
                  <span className="hero-copy-line">con clases online.</span>
                </h1>
                <p className="texto intro">
                  <span className="hero-copy-line">Sin quedarme a cero en verano. Sin trabajar hasta las 10 de la noche.</span>
                  <span className="hero-copy-line">
                    Cobrando por adelantado. Con todos los recursos para que empieces hoy mismo.
                  </span>
                </p>
              </div>
              
              <NewsletterForm />
            </div>
          </div>
        </section>

        {/* Secciones conservadas como código inactivo:
        <section className="resource-section" aria-labelledby="resources-heading">
          <div className="contenedor resource-content">
            <div className="resource-heading">
              <span className="resource-kicker texto-pequeno">DENTRO DE LA CARPETA</span>
              <h2 className="titulo-h2 section-heading" id="resources-heading">
                <span className="resource-heading-line">¿Y si pudieras ganar más sin</span>{" "}
                <span className="resource-heading-line">tener que dar clase <span className="resaltado-amarillo-pastel">los sábados</span>?</span>
              </h2>
              <p className="texto resource-intro">
                Empieza por echar cuentas. Aquí tienes tres recursos para calcular cuánto te sale la hora, poner precio a una cuota mensual y decidir qué clases podrías dar en grupo
              </p>
            </div>
            <div className="resource-grid">
              {resources.map((resource) => (
                <ResourceAnchor className="resource-card" key={resource.number}>
                  <span className="resource-number texto-pequeno">{resource.number}</span>
                  <span className="resource-type texto-pequeno">{resource.type}</span>
                  <h3 className="titulo-h3 resource-title">{resource.title}</h3>
                  <span className="resource-arrow" aria-hidden="true">→</span>
                </ResourceAnchor>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" aria-labelledby="closing-heading">
          <div className="contenedor closing-content">
            <h2 className="titulo-h2 closing-heading" id="closing-heading">
              <span className="closing-heading-line">¿Te guardo un hueco el jueves?</span>{" "}
              <span className="closing-heading-line">Mejor <span className="resaltado-verde-pastel">te mando la carpeta</span>.</span>
            </h2>
            <p className="texto closing-copy">Déjame tu email y te envío los tres recursos gratis.</p>
            <ResourceAnchor className="boton-principal boton-claro">
              Envíame la carpeta →
            </ResourceAnchor>
          </div>
        </section>
        */}
      </main>

      <SiteFooter />
    </>
  );
}
