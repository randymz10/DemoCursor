#!/bin/bash

echo "🚀 Configurando Sistema de Agendamentos para Profissionais de Saúde"
echo "================================================================"

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Por favor, instale o Node.js versão 16 ou superior."
    exit 1
fi

# Verificar se PostgreSQL está instalado
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL não está instalado. Por favor, instale o PostgreSQL."
    exit 1
fi

echo "✅ Node.js e PostgreSQL encontrados"

# Instalar dependências
echo "📦 Instalando dependências..."
npm run install-all

# Configurar variáveis de ambiente
echo "⚙️ Configurando variáveis de ambiente..."
cd backend
if [ ! -f .env ]; then
    cp env.example .env
    echo "📝 Arquivo .env criado. Por favor, edite as configurações do banco de dados."
    echo "   - DB_HOST: localhost"
    echo "   - DB_PORT: 5432"
    echo "   - DB_NAME: healthcare_scheduling"
    echo "   - DB_USER: postgres"
    echo "   - DB_PASSWORD: sua_senha_do_postgres"
    echo "   - JWT_SECRET: seu_jwt_secret_aqui"
else
    echo "✅ Arquivo .env já existe"
fi

# Criar banco de dados
echo "🗄️ Criando banco de dados..."
read -p "Digite a senha do PostgreSQL: " db_password
export PGPASSWORD=$db_password

# Tentar criar o banco de dados
psql -h localhost -U postgres -c "CREATE DATABASE healthcare_scheduling;" 2>/dev/null || echo "Banco de dados já existe ou erro na criação"

# Executar migrações
echo "🔄 Executando migrações..."
npm run db:migrate

# Executar seed
echo "🌱 Populando banco com dados de exemplo..."
npm run db:seed

cd ..

echo ""
echo "🎉 Configuração concluída!"
echo ""
echo "Para executar o projeto:"
echo "  npm run dev"
echo ""
echo "Ou execute separadamente:"
echo "  npm run server  # Backend na porta 5000"
echo "  npm run client  # Frontend na porta 5173"
echo ""
echo "📋 Contas de demonstração:"
echo "  Profissional: joao.silva@clinica.com / 123456"
echo "  Paciente: roberto.almeida@email.com / 123456"
echo ""
echo "🌐 URLs:"
echo "  Frontend: http://localhost:5173"
echo "  Backend API: http://localhost:5000"
echo "" 