import { Role } from "@/shared/auth/roles";

export interface UserDTO {
  id: string;
  nome: string;
  cpf: string;
  email: string;
  role?: Role;
  formacao?: string;
  numeroRegistro?: string;
  dataValidadeCadastro?: string;
  active?: boolean;
}
