# SIGLA Frontend

Frontend do **Sistema Integrado de Gestão de Licenças Ambientais (SIGLA)**. O projeto organiza o protocolo, acompanhamento, análise e emissão de licenças ambientais por perfil de usuário.

> Estado atual: protótipo funcional em React. Autenticação e gestão de usuários usam a API do backend. A criação e o rastreamento inicial de protocolos pelo Responsável Técnico também são reais; os demais fluxos de licença ainda usam mocks locais.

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
| Coordenador         | Protocolos, Emissão de Licenças, Licenças, Usuários, Documentos Padrão |
| Analista            | Licenças, Parecer Técnico, Usuários, Documentos Padrão |
| Administrativo      | Usuários, Documentos Padrão                            |

As regras que limitam quais perfis podem criar novos usuários estão em `src/shared/auth/roleUtils.ts`.

## Funcionalidades principais

### Login

A tela de login valida as credenciais no backend. É necessário iniciar a API e usar uma conta cadastrada no banco. Após o login, o usuário é redirecionado para a página inicial do perfil e as rotas protegidas verificam a sessão e o perfil.

### Gestão de licenças

As telas gerais de licenças ainda usam dados mockados para:

- Filtrar licenças por status
- Paginar resultados
- Abrir os detalhes de um processo
- Permitir ao responsável técnico editar o protocolo que ele criou
- Permitir ao coordenador corrigir status, validade e observações administrativas
- Exibir edição apenas para os perfis e usuários autorizados
- Excluir licença
- Alterar o status persistido no mock
- Ações administrativas gerais de edição, exclusão e transição de status

Os dados dessas telas vêm de `src/shared/components/LicenseTable/mocks/licenses.mock.ts` e são persistidos no `localStorage` pela API mockada em `src/shared/components/LicenseTable/api.ts`. Os fluxos dedicados de criação e rastreamento do Responsável Técnico, fila/atribuição do Coordenador, fila do Analista e registro de parecer técnico usam endpoints reais.

Os detalhes de uma licença apresentam:

- Dados do cliente
- Responsável técnico
- Histórico de tramitações
- Títulos emitidos
- Documentos anexados
- Andamento do processo
- Download individual e em lote

No fluxo real, o Responsável Técnico também pode enviar documentos complementares quando há pendências, e o Analista pode registrar o resultado da vistoria. Pareceres, mudanças automáticas de status e tramitações são persistidos e exibidos nos detalhes.
Após uma vistoria aprovada, o Coordenador encontra o processo em **Emissão de Licenças**, informa as datas de emissão e validade e gera o PDF. O número de controle e a validade ficam persistidos; o Responsável Técnico pode baixar o documento no acompanhamento do protocolo. O PDF gerado pelo MVP não possui assinatura digital.

### Coordenação de processos

O coordenador visualiza protocolos pendentes na fila dedicada e pode atribuir um analista ativo; a atribuição e a transição para `EM_ANDAMENTO` são persistidas pelo backend. Também pode emitir licenças de processos com vistoria aprovada; a emissão gera o PDF e persiste os dados e a transição para `LICENCIADA`.

As telas administrativas gerais ainda permitem tramitações com mudança de status apenas no mock. A API já registra a tramitação vinculada ao parecer técnico, mas ainda não oferece transições administrativas genéricas.

### Protocolo de licença

O responsável técnico pode selecionar:

- Tipo de atividade
- Tipo de licença
- Data do protocolo
- Descrição
- Documentos obrigatórios
- Arquivos anexados

Os tipos de atividade, licença e documentos são definidos em `src/shared/data/licenciamentoCatalog.ts`. O formulário envia os metadados e anexos em `multipart/form-data`; o backend gera o número do processo, grava os metadados no PostgreSQL e salva os arquivos no diretório privado configurado por `UPLOADS_DIR`.

### Rastreamento

A tela de rastreamento lista somente os protocolos reais pertencentes ao Responsável Técnico autenticado. A consulta de detalhes e o download de anexos também passam pelo backend. A edição do protocolo real ainda não está integrada.

No detalhe, o andamento é exibido por timeline e inclui os status: Protocolado, Em Análise, Notificação de Pendências, Realização de Vistoria e Licença Emitida.

### Parecer técnico

O analista pode selecionar um protocolo em andamento que esteja atribuído à sua conta e registrar:

- Processo relacionado
- Nome do requerente
- Data do parecer
- Conclusão favorável, desfavorável ou condicionada
- Justificativa
- Observações

O parecer, a tramitação e a transição de status são persistidos pelo backend em uma única transação. Conclusão favorável leva à vistoria; conclusão condicionada ou desfavorável gera pendências. Após receber documentos complementares, o protocolo volta para análise. A aprovação da vistoria aguarda a emissão persistida da licença.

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
- Fluxo real de criação, listagem e consulta de protocolos para o Responsável Técnico
- Upload e download protegido de anexos do protocolo
- Operações gerais de edição, exclusão e transição de status ainda mockadas
- Registro persistido de parecer, resultado da vistoria e tramitações de status
- Envio de documentos complementares pelo Responsável Técnico
- Atribuição persistida de protocolos ao analista
- Notificações derivadas dos mocks
- Build de produção e lint

### Ainda não integrado ou finalizado

- Sessão baseada em cookie HTTP-only ou token seguro
- Logout funcional
- Integração real das telas gerais de licença e das transições administrativas de status
- Persistência das tramitações administrativas genéricas
- Ações restantes dos menus contextuais
- Loading, erros e mensagens vindos da API
- Tratamento de sessão expirada
- Renovação de token e interceptor para respostas `401`
- Ampliar testes automatizados para os fluxos restantes
- Code splitting e otimização do tamanho do bundle

## Configuração HTTP

Existe uma instância Axios em `src/services/api.ts` apontando para `http://localhost:3333`. Login, sessão e gestão de usuários já utilizam essa instância.

Os demais módulos devem substituir os mocks por chamadas reais conforme seus endpoints forem implementados.
