import type { Metadata } from "next";
import SiteFooter from "../../Components/SiteFooter";
import CalendlyLink from "./CalendlyLink";

export const metadata: Metadata = {
  title: "Suscripción confirmada · María Lipiz",
  description: "En breve recibirás el paso a paso en tu email. Agenda una llamada con María para conocer su mentoría #ProfesLibres.",
};

export default function ConfirmadoPage() {
  return (
    <>
      <main className="confirmado-page">
        <article className="confirmado-content" aria-labelledby="confirmado-title">
          <div className="confirmado-intro">
            <h1 id="confirmado-title" className="titulo-h1">
              En breve recibirás el paso a paso en tu email
            </h1>
            <p className="confirmado-note">
              (Si no aparece, revisa las carpetas de Spam o Promociones).
            </p>
          </div>
          <p className="confirmado-text">
            Si, además, quieres que te ayude a{" "}
            <strong className="resaltado-verde-pastel">vivir cómodamente de tus clases particulares</strong>{" "}
            y de enseñar lo que te gusta,{" "}
            <strong className="resaltado-azul-pastel">sin quedarte a 0 en verano</strong>,{" "}
            <strong className="resaltado-rojo-pastel">sin que te cancelen</strong>,{" "}
            <strong className="resaltado-morado-pastel">sin que te cueste arrancar en septiembre</strong>{" "}
            y{" "}
            <strong className="resaltado-amarillo-pastel">cobrando por adelantado</strong>:
          </p>
          <CalendlyLink />
          <p className="confirmado-text">
            En esta llamada analizaremos tu situación actual, que te está limitando y veremos si tiene sentido que trabajemos juntos dentro de mi mentoría.
          </p>
          <p className="confirmado-note">(Te atenderé yo, no una IA ni un asistente).</p>
          <p className="confirmado-signature"><strong>— María</strong></p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
