import { env } from "@/config/env";
import { canAccess, HOME_POR_PERFIL } from "@/config/navigation";
import MainLayout from "@/layout/main-layout";
import AprovacoesPage from "@/pages/protected/aprovacoes";
import CalendarioPage from "@/pages/protected/calendario";
import ComunicacoesPage from "@/pages/protected/comunicacoes";
import DocumentosPage from "@/pages/protected/documentos";
import IntegracaoAvaPage from "@/pages/protected/integracao-ava";
import PainelPage from "@/pages/protected/painel";
import PopupsPage from "@/pages/protected/popups";
import ProcessosPage from "@/pages/protected/processos";
import SistemasOrigemPage from "@/pages/protected/sistemas-origem";
import VinculosPage from "@/pages/protected/vinculos";
import PrivateRoute from "@/routes/private-route";
import { usePerfilStore } from "@/stores/perfil.store";
import { useThemeStore } from "@/stores/theme.store";
import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

const Laboratorio = lazy(() => import("@/pages/protected/laboratorio"));
const Direcoes = lazy(() => import("@/pages/protected/direcoes"));

function Admin({ children }: { children: ReactNode }) {
   const perfil = usePerfilStore(s => s.perfil);
   return perfil === "ADMIN" ? <Suspense fallback={<p role="status">Abrindo laboratório…</p>}>{children}</Suspense> : <HomeRedirect />;
}

function HomeRedirect() {
   const perfil = usePerfilStore(s => s.perfil);
   return <Navigate to={HOME_POR_PERFIL[perfil]} replace />;
}

/** Rota fora do perfil ativo volta para a home do perfil. */
function Guard({ children }: { children: ReactNode }) {
   const perfil = usePerfilStore(s => s.perfil);
   const { pathname } = useLocation();
   if (!canAccess(perfil, pathname)) return <Navigate to={HOME_POR_PERFIL[perfil]} replace />;
   return children;
}

export default function AppRoute() {
   const theme = useThemeStore(s => s.theme);
   return (
      <BrowserRouter basename={env.baseUrl}>
         <Toaster position="top-center" theme={theme} closeButton toastOptions={{ classNames: { toast: "font-sans" } }} />
         <Routes>
            <Route path="/" element={<HomeRedirect />} />

            <Route element={<PrivateRoute />}>
               <Route element={<MainLayout />}>
                  <Route path="/laboratorio" element={<Admin><Laboratorio /></Admin>} />
                  <Route path="/laboratorio/direcoes" element={<Admin><Direcoes /></Admin>} />
                  <Route
                     path="/painel"
                     element={
                        <Guard>
                           <PainelPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/processos"
                     element={
                        <Guard>
                           <ProcessosPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/aprovacoes"
                     element={
                        <Guard>
                           <AprovacoesPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/integracao-ava"
                     element={
                        <Guard>
                           <IntegracaoAvaPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/documentos"
                     element={
                        <Guard>
                           <DocumentosPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/vinculos"
                     element={
                        <Guard>
                           <VinculosPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/calendario"
                     element={
                        <Guard>
                           <CalendarioPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/comunicacoes"
                     element={
                        <Guard>
                           <ComunicacoesPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/popups"
                     element={
                        <Guard>
                           <PopupsPage />
                        </Guard>
                     }
                  />
                  <Route
                     path="/sistemas-origem"
                     element={
                        <Guard>
                           <SistemasOrigemPage />
                        </Guard>
                     }
                  />
               </Route>
            </Route>

            <Route path="*" element={<HomeRedirect />} />
         </Routes>
      </BrowserRouter>
   );
}
