# Sistema de Agendamentos para Profissionais de Saúde

Um sistema completo de agendamentos desenvolvido com Node.js, Express, PostgreSQL no backend e React com Vite no frontend.

## 🚀 Tecnologias Utilizadas

### Backend
- **Node.js** com ES Modules
- **Express.js** - Framework web
- **PostgreSQL** - Banco de dados
- **bcryptjs** - Criptografia de senhas
- **jsonwebtoken** - Autenticação JWT
- **express-validator** - Validação de dados
- **moment** - Manipulação de datas
- **helmet** - Segurança
- **express-rate-limit** - Rate limiting

### Frontend
- **React 18** - Biblioteca JavaScript
- **Vite** - Build tool
- **React Router DOM** - Roteamento
- **Axios** - Cliente HTTP
- **React Hook Form** - Gerenciamento de formulários
- **React Hot Toast** - Notificações
- **Tailwind CSS** - Framework CSS
- **Lucide React** - Ícones
- **date-fns** - Manipulação de datas

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- PostgreSQL (versão 12 ou superior)
- npm ou yarn

## 🛠️ Instalação

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd healthcare-scheduling-system
```

### 2. Instale as dependências
```bash
npm run install-all
```

### 3. Configure o banco de dados PostgreSQL
- Crie um banco de dados chamado `healthcare_scheduling`
- Configure as variáveis de ambiente no arquivo `backend/.env` (copie de `backend/env.example`)

### 4. Configure as variáveis de ambiente
```bash
cd backend
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=healthcare_scheduling
DB_USER=postgres
DB_PASSWORD=sua_senha

# Configurações do Servidor
PORT=5000
NODE_ENV=development

# JWT Secret
JWT_SECRET=seu_jwt_secret_aqui

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 5. Execute as migrações e seed
```bash
cd backend
npm run db:migrate
npm run db:seed
```

## 🚀 Executando o Projeto

### Desenvolvimento
```bash
# Executar backend e frontend simultaneamente
npm run dev

# Ou executar separadamente:
npm run server  # Backend na porta 5000
npm run client  # Frontend na porta 5173
```

### Produção
```bash
npm run build
npm start
```

## 📁 Estrutura do Projeto

```
healthcare-scheduling-system/
├── backend/
│   ├── database/
│   │   ├── config.js
│   │   ├── migrate.js
│   │   └── seed.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── professionals.js
│   │   ├── patients.js
│   │   ├── appointments.js
│   │   └── specialties.js
│   ├── server.js
│   ├── package.json
│   └── env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── package.json
└── README.md
```

## 🔐 Funcionalidades

### Autenticação
- Login para profissionais e pacientes
- Registro de novos usuários
- Autenticação JWT
- Middleware de proteção de rotas

### Profissionais de Saúde
- Cadastro com especialidade
- Visualização de agenda
- Gerenciamento de pacientes
- Atualização de perfil

### Pacientes
- Cadastro com dados pessoais
- Busca de profissionais por especialidade
- Agendamento de consultas
- Histórico de agendamentos

### Agendamentos
- Criação de agendamentos
- Verificação de disponibilidade
- Cancelamento de consultas
- Status de agendamento (agendado, confirmado, cancelado, etc.)

### Especialidades
- CRUD de especialidades médicas
- Associação com profissionais

## 🗄️ Banco de Dados

### Tabelas Principais
- **specialties** - Especialidades médicas
- **professionals** - Profissionais de saúde
- **patients** - Pacientes
- **appointments** - Agendamentos

### Relacionamentos
- Profissionais → Especialidades (N:1)
- Agendamentos → Profissionais (N:1)
- Agendamentos → Pacientes (N:1)

## 🔧 API Endpoints

### Autenticação
- `POST /api/auth/professional/login` - Login profissional
- `POST /api/auth/patient/login` - Login paciente
- `GET /api/auth/verify` - Verificar token

### Profissionais
- `GET /api/professionals` - Listar profissionais
- `GET /api/professionals/:id` - Buscar profissional
- `POST /api/professionals` - Criar profissional
- `PUT /api/professionals/:id` - Atualizar profissional
- `DELETE /api/professionals/:id` - Desativar profissional

### Pacientes
- `GET /api/patients` - Listar pacientes (apenas profissionais)
- `GET /api/patients/:id` - Buscar paciente
- `POST /api/patients` - Criar paciente
- `PUT /api/patients/:id` - Atualizar paciente
- `DELETE /api/patients/:id` - Desativar paciente

### Agendamentos
- `GET /api/appointments` - Listar agendamentos
- `GET /api/appointments/:id` - Buscar agendamento
- `POST /api/appointments` - Criar agendamento
- `PUT /api/appointments/:id` - Atualizar agendamento
- `DELETE /api/appointments/:id` - Cancelar agendamento
- `GET /api/appointments/available-slots/:professional_id` - Horários disponíveis

### Especialidades
- `GET /api/specialties` - Listar especialidades
- `GET /api/specialties/:id` - Buscar especialidade
- `POST /api/specialties` - Criar especialidade
- `PUT /api/specialties/:id` - Atualizar especialidade
- `DELETE /api/specialties/:id` - Deletar especialidade

## 👥 Usuários de Exemplo

### Profissionais
- **Dr. João Silva** (Cardiologia)
  - Email: joao.silva@clinica.com
  - Senha: 123456

- **Dra. Maria Santos** (Dermatologia)
  - Email: maria.santos@clinica.com
  - Senha: 123456

### Pacientes
- **Roberto Almeida**
  - Email: roberto.almeida@email.com
  - Senha: 123456

- **Fernanda Rodrigues**
  - Email: fernanda.rodrigues@email.com
  - Senha: 123456

## 🔒 Segurança

- Senhas criptografadas com bcrypt
- Autenticação JWT
- Rate limiting
- Validação de dados
- Middleware de segurança (Helmet)
- CORS configurado

## 🎨 Interface

- Design responsivo com Tailwind CSS
- Componentes reutilizáveis
- Navegação intuitiva
- Notificações em tempo real
- Formulários validados

## 📝 Licença

Este projeto está sob a licença MIT.

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório. 