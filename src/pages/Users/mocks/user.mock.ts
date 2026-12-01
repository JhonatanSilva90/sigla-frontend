import type { UserDTO } from '../types';

export const USER_MOCK: UserDTO[] = [
  { id: '1', nome: 'Ana Teipal', cpf: '123.456.789-10', email: 'ana@email.com', role: 'COORDINATOR', formacao: 'Engenharia', numeroRegistro: '12345', dataValidadeCadastro: '10/01/2025' },
  { id: '2', nome: 'Guilherme Melo', cpf: '456.789.123-45', email: 'gui@email.com', role: 'ANALYST', formacao: 'Administracao', numeroRegistro: '67890', dataValidadeCadastro: '15/06/2025' },
  { id: '3', nome: 'Fernanda Gomes', cpf: '789.123.456-78', email: 'fer@email.com', role: 'TECHNICAL_RESPONSIBLE', formacao: 'Medicina', numeroRegistro: '11223', dataValidadeCadastro: '31/12/2026' },
  { id: '4', nome: 'Lucas Pereira', cpf: '321.654.987-00', email: 'lucas@email.com', role: 'ADMINISTRATIVE', formacao: 'Direito', numeroRegistro: '44556', dataValidadeCadastro: '20/09/2025' },
  { id: '5', nome: 'Mariana Silva', cpf: '987.654.321-11', email: 'mariana@email.com', role: 'TECHNICAL_RESPONSIBLE', formacao: 'Psicologia', numeroRegistro: '77889', dataValidadeCadastro: '01/03/2026' },
  { id: '6', nome: 'Carlos Eduardo', cpf: '654.321.987-22', email: 'carlos@email.com', role: 'SECRETARY', formacao: 'Engenharia Civil', numeroRegistro: '99001', dataValidadeCadastro: '05/02/2025' },
  { id: '7', nome: 'Juliana Costa', cpf: '159.753.486-33', email: 'juliana@email.com', role: 'TECHNICAL_RESPONSIBLE', formacao: 'Enfermagem', numeroRegistro: '22334', dataValidadeCadastro: '30/06/2026' },
  { id: '8', nome: 'Rafael Oliveira', cpf: '753.159.842-44', email: 'rafael@email.com', role: 'TECHNICAL_RESPONSIBLE', formacao: 'Arquitetura', numeroRegistro: '55667', dataValidadeCadastro: '10/11/2024' },
  { id: '9', nome: 'Patricia Mendes', cpf: '852.456.963-55', email: 'patricia@email.com', role: 'ANALYST', formacao: 'Administracao', numeroRegistro: '88990', dataValidadeCadastro: '28/02/2026' },
  { id: '10', nome: 'Fernando Almeida', cpf: '963.852.741-66', email: 'fernando@email.com', role: 'TECHNICAL_RESPONSIBLE', formacao: 'Producao', numeroRegistro: '11234', dataValidadeCadastro: '01/08/2025' },
  { id: '11', nome: 'Beatriz Souza', cpf: '741.852.963-77', email: 'beatriz@email.com', role: 'ADMINISTRATIVE', formacao: 'Contabilidade', numeroRegistro: '33445', dataValidadeCadastro: '31/12/2026' },
];

export function addMockUser(user: Partial<UserDTO>) {
  const nextId =
    USER_MOCK.reduce((max, user) => Math.max(max, Number(user.id)), 0) + 1;
  USER_MOCK.push({
    id: String(nextId),
    nome: user.nome || '-',
    cpf: user.cpf || '',
    email: user.email || '',
    role: user.role,
    formacao: user.formacao,
    numeroRegistro: user.numeroRegistro,
    dataValidadeCadastro: user.dataValidadeCadastro,
  } as UserDTO);
}
