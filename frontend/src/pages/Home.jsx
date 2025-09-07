import { Link } from 'react-router-dom';
import { Calendar, Users, Shield, Clock, Heart } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Sistema de Agendamentos para
            <span className="text-primary-600"> Profissionais de Saúde</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Gerencie seus agendamentos de forma eficiente e segura. 
            Conecte profissionais de saúde e pacientes em uma plataforma moderna e intuitiva.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/login"
              className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
            >
              Entrar no Sistema
            </Link>
            <Link
              to="/register"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg border-2 border-primary-600 hover:bg-primary-50 transition-colors font-semibold"
            >
              Criar Conta
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <Calendar className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Agendamentos Inteligentes</h3>
            <p className="text-gray-600">
              Sistema de agendamento automatizado com verificação de disponibilidade em tempo real.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <Users className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Gestão de Usuários</h3>
            <p className="text-gray-600">
              Controle completo de profissionais e pacientes com perfis personalizados.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <Shield className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Segurança Total</h3>
            <p className="text-gray-600">
              Dados protegidos com criptografia e autenticação JWT segura.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <Clock className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Disponibilidade 24/7</h3>
            <p className="text-gray-600">
              Acesso ao sistema a qualquer momento para agendamentos e consultas.
            </p>
          </div>
        </div>

        {/* How it Works Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Como Funciona</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Cadastre-se</h3>
              <p className="text-gray-600">
                Crie sua conta como profissional de saúde ou paciente.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Conecte-se</h3>
              <p className="text-gray-600">
                Encontre profissionais ou pacientes e visualize disponibilidades.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Agende</h3>
              <p className="text-gray-600">
                Marque consultas de forma rápida e segura.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-primary-600 rounded-lg p-8 text-white">
            <Heart className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Pronto para começar?</h2>
            <p className="text-xl mb-6 opacity-90">
              Junte-se a milhares de profissionais e pacientes que já confiam em nossa plataforma.
            </p>
            <Link
              to="/register"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold inline-block"
            >
              Começar Agora
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home; 