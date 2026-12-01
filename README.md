# SIGLA Frontend

Frontend do **Sistema Integrado de Gestão de Licenças Ambientais (SIGLA)**. O projeto organiza o protocolo, acompanhamento, análise e emissão de licenças ambientais por perfil de usuário.

> Estado atual: protótipo funcional em React. Autenticação e gestão de usuários já usam a API do backend; licenças e outros fluxos ainda usam dados simulados ou mocks locais.

## Tecnologias

- React 19
- TypeScript
- Vite
- React Router
- Material UI
- SCSS Modules
- Axios
- Dayjs
- Yup
- ESLint

## Executando o projeto

### Pré-requisitos

- Node.js
- npm

### Instalação e desenvolvimento

```bash
npm install
npm run dev
```

A Vite informa no terminal a URL local disponível, normalmente `http://localhost:5173`.

### Verificação e build

```bash
npm test
npm run test:coverage
npm run lint
npm run build
npm run preview
```

Os testes Vitest ficam junto aos módulos e componentes correspondentes, com arquivos `.test.ts` ou `.test.tsx`.
Durante o desenvolvimento, use `npm run test:watch` para reexecutar os testes ao salvar arquivos.

## Arquitetura geral

A aplicação inicia em `src/main.tsx` e monta o tema, o roteador e o provedor de notificações em `src/App.tsx`.

As rotas ficam em `src/app/routes/AppRoutes.tsx`. O layout principal contém o cabeçalho, o conteúdo e o rodapé. As áreas internas por perfil combinam o layout principal com uma sidebar fixa.

Estrutura principal:

```text
src/
├── app/routes/           Rotas da aplicação
├── features/users/       Formulários específicos de usuários
├── layouts/              Layout principal
├── pages/                Páginas e fluxos do produto
├── services/             Configuração HTTP compartilhada
├── shared/auth/          Perfis e permissões simulados
├── shared/components/    Tabelas, formulários, menu e componentes reutilizáveis
├── shared/layouts/       Layout baseado no perfil do usuário
├── shared/notifications/ Sistema de contadores e badges
├── shared/data/          Catálogos de licenciamento
├── shared/types/         Tipos compartilhados
└── theme/                Tema MUI e variáveis CSS
```

## Perfis de usuário

Os perfis disponíveis estão em `src/shared/auth/roles.ts`:

- Secretário
- Coordenador
- Analista
- Administrativo
- Responsável Técnico

A autenticação usa `POST /auth/login` e `GET /auth/me`. O token JWT e a sessão são armazenados no `localStorage` pelo módulo `src/shared/auth/authService.ts`; o Axios envia o token como Bearer nas chamadas protegidas.

Cada perfil possui sua própria sidebar e um conjunto de rotas:

| Perfil              | Menus principais                                       |
| ------------------- | ------------------------------------------------------ |
| Responsável Técnico | Rastreamento, Protocolo, Documentos Padrão             |
| Secretário          | Licenças, Usuários, Documentos Padrão                  |
| Coordenador         | Protocolos, Licenças, Usuários, Documentos Padrão      |
| Analista            | Licenças, Parecer Técnico, Usuários, Documentos Padrão |
| Administrativo      | Usuários, Documentos Padrão                            |

As regras que limitam quais perfis podem criar novos usuários estão em `src/shared/auth/roleUtils.ts`.

## Funcionalidades principais

### Login

A tela de login valida as credenciais no backend. É necessário iniciar a API e usar uma conta cadastrada no banco. Após o login, o usuário é redirecionado para a página inicial do perfil e as rotas protegidas verificam a sessão e o perfil.

### Gestão de licenças

A tela de acompanhamento permite:

- Filtrar licenças por status
- Paginar resultados
- Abrir os detalhes de um processo
- Criar licença pelo fluxo de protocolo
- Permitir ao responsável técnico editar o protocolo que ele criou
- Permitir ao coordenador corrigir status, validade e observações administrativas
- Exibir edição apenas para os perfis e usuários autorizados
- Excluir licença
- Alterar o status persistido no mock
- Atribuir analista a processos protocolados

Os dados iniciais vêm de `src/shared/components/LicenseTable/mocks/licenses.mock.ts` e são persistidos no `localStorage` pela API mockada em `src/shared/components/LicenseTable/api.ts`.

Os detalhes de uma licença apresentam:

- Dados do cliente
- Responsável técnico
- Histórico de tramitações
- Títulos emitidos
- Documentos anexados
- Andamento do processo
- Download individual e em lote

### Coordenação de processos

O coordenador visualiza processos protocolados e pode atribuir um analista antes de enviá-los para análise.

Atualmente essa alteração ocorre apenas no estado React local, sem persistência.

A partir da tela de detalhes, o coordenador pode registrar uma nova tramitação informando novo status, data, órgão e descrição. A operação atualiza simultaneamente o histórico, o status e o andamento da licença no mock persistido.

### Protocolo de licença

O responsável técnico pode selecionar:

- Tipo de atividade
- Tipo de licença
- Data do protocolo
- Descrição
- Documentos obrigatórios
- Arquivos anexados

Os tipos de atividade, licença e documentos são definidos em `src/shared/data/licenciamentoCatalog.ts`. Arquivos anexados são convertidos para persistência mockada no `localStorage` e vinculados ao documento da licença.

### Rastreamento

A tela de rastreamento lista as licenças protocoladas pelo responsável técnico autenticado. Os registros podem abrir detalhes ou entrar na edição do protocolo próprio.

No detalhe, o andamento é exibido por timeline e inclui os status: Protocolado, Em Análise, Notificação de Pendências, Realização de Vistoria e Licença Emitida.

### Parecer técnico

O analista pode selecionar uma licença em andamento e registrar:

- Processo relacionado
- Nome do requerente
- Data do parecer
- Conclusão favorável, desfavorável ou condicionada
- Justificativa
- Observações

O parecer é persistido no `localStorage`, junto da licença selecionada. O histórico de tramitações e o título emitido também são atualizados. Somente licenças em andamento atribuídas ao analista autenticado aparecem para seleção.

### Gestão de usuários

A tela de usuários inclui:

- Listagem de usuários
- Filtros por nome, CPF e e-mail
- Paginação
- Tipo e validade do cadastro
- Cadastro, edição e exclusão de usuários
- Validade do cadastro
- Integração real com `GET`, `POST`, `PUT` e `DELETE /users`
- IDs UUID do backend tratados como `string`
- Senha inicial obrigatória no cadastro e opcional na edição
- Permissões de leitura e escrita verificadas no frontend e no backend

O formulário e a listagem usam `src/pages/Users/api.ts`. Os mocks locais ainda são utilizados por partes não migradas, como notificações e atribuição de analistas.

## Sistema de notificações

As contagens dos menus são calculadas em `src/shared/notifications/notificationService.ts`.

Regras atuais:

- Coordenador e secretário: processos protocolados, licenças vencidas e cadastros vencidos
- Analista: licenças vencidas e licenças em análise
- Responsável técnico: movimentos em rastreamento

Datas vencidas são calculadas a partir dos dados mockados; nenhum contador é definido manualmente. Ao acessar uma rota, sua notificação correspondente é zerada apenas no estado da aplicação.

## Layout e componentes compartilhados

- `src/layouts/MainLayout`: cabeçalho, conteúdo e rodapé
- `src/shared/layouts/RoleLayout`: combina sidebar fixa e página interna
- `src/shared/components/Menu`: navegação lateral com badges
- `src/shared/components/template/AppHeader`: cabeçalho fixo e menu do usuário
- `src/shared/components/DataTable`: tabela reutilizável
- `src/shared/components/LicenseTable`: acompanhamento de licenças
- `src/shared/components/LicenseStepper`: etapas de andamento
- `src/shared/components/FileUpload`: seleção de arquivos
- `src/shared/components/FormField` e `DateField`: campos reutilizáveis
- `src/theme`: tema MUI e variáveis visuais

## Estado atual da integração

### Já implementado

- Navegação entre perfis e páginas
- Filtros e paginação
- Sidebar fixa por perfil
- Cabeçalho fixo
- Layout com tema MUI
- Login real e verificação de sessão com o backend
- CRUD real de usuários com autorização por perfil
- CRUD mockado de licenças
- Detalhes de licenças persistidos no `localStorage`
- Fluxo visual de protocolo
- Fluxo visual de parecer técnico
- Envio visual de processo para análise
- Notificações derivadas dos mocks
- Build de produção e lint

### Ainda não integrado ou finalizado

- Sessão baseada em cookie HTTP-only ou token seguro
- Logout funcional
- Persistência real de licenças e pareceres no backend
- Upload real de documentos
- Dados de histórico e tramitações vindos da API
- Ações restantes dos menus contextuais
- Loading, erros e mensagens vindos da API
- Tratamento de sessão expirada
- Renovação de token e interceptor para respostas `401`
- Testes automatizados
- Code splitting e otimização do tamanho do bundle

## Configuração HTTP

Existe uma instância Axios em `src/services/api.ts` apontando para `http://localhost:3333`. Login, sessão e gestão de usuários já utilizam essa instância.

Os demais módulos devem substituir os mocks por chamadas reais conforme seus endpoints forem implementados.
