# Controle Financeiro - API

Uma aplicação web robusta para gerenciamento de finanças pessoais, construída com **Express.js**, **TypeScript** e **PostgreSQL**.

## 📋 Sobre

A API Controle Financeiro permite que usuários gerenciem suas transações financeiras (receitas e despesas) de forma segura e organizada. O sistema oferece autenticação via JWT, autorização baseada em roles e categorização de transações.

## 🚀 Funcionalidades

- ✅ **Autenticação de Usuários** - Registro e login com senhas criptografadas (bcrypt)
- ✅ **Autenticação Segura** - JWT (JSON Web Tokens) para sessões
- ✅ **Gerenciamento de Transações** - Criar, ler, atualizar e deletar transações
- ✅ **Categorização** - 13 categorias de transações (alimentação, transporte, saúde, educação, etc.)
- ✅ **Tipos de Transação** - Receita (income) e Despesa (expense)
- ✅ **Controle de Acesso** - Sistema de roles (admin/user)
- ✅ **Validação de Dados** - Validação com Zod
- ✅ **CORS Habilitado** - Suporte para requisições cross-origin
- ✅ **Tratamento de Erros** - Middleware centralizado para tratamento de exceções

## 🛠️ Tecnologias

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Express** | 4.19.2 | Framework web |
| **TypeScript** | 5.5.4 | Linguagem tipada |
| **Prisma** | 5.19.1 | ORM para banco de dados |
| **PostgreSQL** | - | Banco de dados |
| **JWT** | 9.0.2 | Autenticação |
| **Bcrypt** | 5.1.1 | Hashing de senhas |
| **Zod** | 3.24.1 | Validação de esquemas |
| **CORS** | 2.8.6 | Compartilhamento de recursos |

## 📁 Estrutura do Projeto

```
src/
├── controllers/           # Lógica de negócio das rotas
│   ├── sessions-controller.ts      # Autenticação
│   ├── transactions-controller.ts  # Gerenciamento de transações
│   └── users-controller.ts         # Gerenciamento de usuários
├── routes/               # Definição de rotas
│   ├── index.ts
│   ├── sessions-route.ts
│   ├── transactions-route.ts
│   └── users-route.ts
├── middlewares/          # Middlewares personalizados
│   ├── allow-roles.ts              # Autorização por roles
│   ├── ensure-authenticated.ts     # Verificação de JWT
│   └── error-handler.ts            # Tratamento de erros
├── database/            # Configuração do Prisma
│   └── prisma.ts
├── configs/             # Configurações
│   └── jwt.ts
├── types/               # Tipos e interfaces TypeScript
│   └── express.d.ts
├── utils/               # Utilitários
│   └── AppError.ts
└── server.ts            # Entrada da aplicação

prisma/
├── schema.prisma        # Definição do banco de dados
└── migrations/          # Histórico de migrações
```

## 🗄️ Modelos de Dados

### Users
```typescript
- id: UUID (chave primária)
- name: string
- email: string (único)
- password: string (hash bcrypt)
- role: enum (admin | user)
- transactions: relação com Transactions
- createdAt: timestamp
```

### Transactions
```typescript
- id: UUID (chave primária)
- userId: UUID (chave estrangeira)
- description: string
- amount: float
- type: enum (income | expense)
- category: enum (food, transport, health, education, leisure, shopping, accounts, salary, freelance, investments, bonus, accommodation, others)
- date: datetime
- createdAt: timestamp
```

## 📝 Categorias de Transação

- 🍔 **food** - Alimentação
- 🚕 **transport** - Transporte
- 🏥 **health** - Saúde
- 🎓 **education** - Educação
- 🎮 **leisure** - Lazer
- 🛍️ **shopping** - Compras
- 💳 **accounts** - Contas
- 🏠 **accommodation** - Hospedagem
- 💰 **salary** - Salário
- 💼 **freelance** - Freelance
- 📈 **investments** - Investimentos
- 🎁 **bonus** - Bônus
- 📦 **others** - Outros

## ⚙️ Instalação e Configuração

### Pré-requisitos

- Node.js (v18 ou superior)
- PostgreSQL
- npm ou yarn

### Passos

1. **Clone o repositório**
```bash
git clone <seu-repositorio>
cd controle-financeiro/api
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**

Crie um arquivo `.env` na raiz do projeto:
```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/controle_financeiro"
JWT_SECRET="sua-chave-secreta-super-segura"
```

4. **Configure o banco de dados**
```bash
npx prisma migrate dev
```

5. **Inicie o servidor**
```bash
npm start
```

O servidor estará rodando em `http://localhost:3333`

## 🔐 Autenticação

A API utiliza **JWT (JSON Web Tokens)** para autenticação. Todos os endpoints (exceto login/registro) requerem um token válido no header:

```
Authorization: Bearer <seu-token-jwt>
```

## 🚀 Endpoints Principais

### Sessões (Autenticação)
- `POST /sessions/register` - Registrar novo usuário
- `POST /sessions/login` - Fazer login

### Usuários
- `GET /users/profile` - Obter perfil do usuário autenticado
- `PUT /users/:id` - Atualizar dados do usuário

### Transações
- `GET /transactions` - Listar transações do usuário
- `GET /transactions/:id` - Obter transação específica
- `POST /transactions` - Criar nova transação
- `PUT /transactions/:id` - Atualizar transação
- `DELETE /transactions/:id` - Deletar transação

## 📜 Scripts Disponíveis

```bash
# Iniciar servidor em modo desenvolvimento (auto-reload)
npm start

# Executar migrações Prisma
npx prisma migrate dev

# Abrir Prisma Studio (interface visual do banco)
npx prisma studio

# Gerar cliente Prisma
npx prisma generate
```

## 🐳 Docker Compose

O projeto inclui um `docker-compose.yml` configurado para facilitar o desenvolvimento:

```bash
# Subir o container do PostgreSQL
docker-compose up -d
```

## 🔍 Middlewares

### `ensure-authenticated.ts`
Verifica se o usuário está autenticado via JWT antes de acessar rotas protegidas.

### `allow-roles.ts`
Controla autorização baseada em roles (admin/user).

### `error-handler.ts`
Middleware centralizado para tratamento e formatação de erros.

## 📦 Tratamento de Erros

A aplicação utiliza a classe `AppError` para gerenciar erros de forma consistente:

```typescript
import { AppError } from "./utils/AppError";

throw new AppError("Mensagem de erro", 400);
```

## 🤝 Contribuindo

1. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
2. Commit suas mudanças (`git commit -am 'Adiciona nova feature'`)
3. Push para a branch (`git push origin feature/MinhaFeature`)
4. Abra um Pull Request

## 📄 Licença

ISC

## 👨‍💻 Autor

**Lucas Vinícius**
