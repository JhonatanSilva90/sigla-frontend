import { Routes, Route, Navigate } from "react-router-dom";
import { LicenseTable } from "@/shared/components/LicenseTable/LicenseTable";
import {
  Login,
  Details,
  RegisteredLicenses,
  Users,
  ProtocolForm,
  LicenseTracker,
  LicenseIssuanceQueue,
  AnalystLicenseQueue,
  ProtocolDetails,
  StandardDocuments,
  TechnicalOpinion,
  EditLicense,
} from "@/pages";
import { UserForm, TechnicalResponsibleForm } from "@/features/users";
import { MainLayout } from "@/layouts";
import { RoleLayout } from "@/shared/layouts/RoleLayout";
import { ProtectedRoute } from "@/shared/auth/ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      {/* Rota padrão */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />

      {/* Rotas autenticadas */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
        {/* Usuários */}
        <Route
          element={
            <ProtectedRoute
              roles={[
                "SECRETARY",
                "COORDINATOR",
                "ANALYST",
                "ADMINISTRATIVE",
              ]}
            />
          }
        >
          <Route path="/users" element={<Users />} />
        </Route>
        <Route
          element={
            <ProtectedRoute
              roles={["SECRETARY", "COORDINATOR", "ADMINISTRATIVE"]}
            />
          }
        >
          <Route path="/users/new" element={<UserForm />} />
        </Route>
        <Route
          element={<ProtectedRoute roles={["ADMINISTRATIVE"]} />}
        >
          <Route path="/users/:id/edit" element={<UserForm />} />
        </Route>
        <Route
          path="/users/technical-responsible/new"
          element={<TechnicalResponsibleForm />}
        />

        {/* Licenças */}
        <Route path="/licenses" element={<LicenseTable />} />
        <Route
          path="/technical-responsible/licenses/:id/edit"
          element={<ProtectedRoute roles={["TECHNICAL_RESPONSIBLE"]} />}
        >
          <Route index element={<EditLicense />} />
        </Route>
        <Route
          path="/coordinator/licenses/:id/edit"
          element={<ProtectedRoute roles={["COORDINATOR"]} />}
        >
          <Route index element={<EditLicense />} />
        </Route>
        <Route path="/licenses/:id" element={<Details />} />

        {/* Rotas aninhadas - Responsável Técnico */}
        <Route
          path="technical-responsible"
          element={
            <RoleLayout
              title="RESPONSÁVEL TÉCNICO"
              allowedRoles={["TECHNICAL_RESPONSIBLE"]}
              menuItems={[
                { label: "Rastreamento", path: "tracker" },
                { label: "Protocolo", path: "protocol" },
                { label: "Documentos Padrão", path: "standard-documents" },
              ]}
            />
          }
        >
          <Route index element={<Navigate to="tracker" replace />} />
          <Route path="tracker" element={<LicenseTracker />} />
          <Route path="protocol" element={<ProtocolForm />} />
          <Route path="licenses/:id" element={<ProtocolDetails />} />
          <Route path="standard-documents" element={<StandardDocuments />} />
        </Route>

        {/* Rotas aninhadas - Secretaria */}
        <Route
          path="secretary"
          element={
            <RoleLayout
              title="SECRETÁRIO"
              allowedRoles={["SECRETARY"]}
              menuItems={[
                { label: "Licenças", path: "licenses" },
                { label: "Usuários", path: "users" },
                { label: "Documentos Padrão", path: "standard-documents" },
              ]}
            />
          }
        >
          <Route index element={<Navigate to="licenses" replace />} />
          <Route path="licenses" element={<LicenseTable />} />
          <Route path="users" element={<Users />} />
          <Route path="standard-documents" element={<StandardDocuments />} />
        </Route>

        {/* Rota aninhada - Coordenador */}
        <Route
          path="coordinator"
          element={
            <RoleLayout
              title="COORDENADOR"
              allowedRoles={["COORDINATOR"]}
              menuItems={[
                { label: "Protocolos", path: "protocols" },
                { label: "Emissão de Licenças", path: "issuance" },
                { label: "Licenças", path: "licenses" },
                { label: "Usuários", path: "users" },
                { label: "Documentos Padrão", path: "standard-documents" },
              ]}
            />
          }
        >
          <Route index element={<Navigate to="protocols" replace />} />
          <Route path="protocols" element={<RegisteredLicenses />} />
          <Route
            path="protocols/:id"
            element={<ProtocolDetails audience="coordinator" />}
          />
          <Route path="issuance" element={<LicenseIssuanceQueue />} />
          <Route
            path="issuance/:id"
            element={<ProtocolDetails audience="issuance" />}
          />
          <Route path="licenses" element={<LicenseTable />} />
          <Route path="users" element={<Users />} />
          <Route path="standard-documents" element={<StandardDocuments />} />
        </Route>

        {/* Rota aninhada - Analista */}
        <Route
          path="analyst"
          element={
            <RoleLayout
              title="ANALISTA"
              allowedRoles={["ANALYST"]}
              menuItems={[
                { label: "Licenças", path: "licenses" },
                { label: "Parecer Técnico", path: "opinions" },
                { label: "Usuários", path: "users" },
                { label: "Documentos Padrão", path: "standard-documents" },
              ]}
            />
          }
        >
          <Route index element={<Navigate to="licenses" replace />} />
          <Route path="licenses" element={<AnalystLicenseQueue />} />
          <Route
            path="licenses/:id"
            element={<ProtocolDetails audience="analyst" />}
          />
          <Route path="opinions" element={<TechnicalOpinion />} />
          <Route path="users" element={<Users />} />
          <Route path="standard-documents" element={<StandardDocuments />} />
        </Route>

        {/* Rota aninhada - Administrativo */}
        <Route
          path="administrative"
          element={
            <RoleLayout
              title="ADMINISTRATIVO"
              allowedRoles={["ADMINISTRATIVE"]}
              menuItems={[
                { label: "Usuários", path: "users" },
                { label: "Documentos Padrão", path: "standard-documents" },
              ]}
            />
          }
        >
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<Users />} />
          <Route path="standard-documents" element={<StandardDocuments />} />
        </Route>
        </Route>
      </Route>
    </Routes>
  );
}
