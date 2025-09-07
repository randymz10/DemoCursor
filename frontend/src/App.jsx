import { Routes, Route } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import LoadingSpinner from './components/LoadingSpinner';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfessionalDashboard from './pages/ProfessionalDashboard';
import PatientDashboard from './pages/PatientDashboard';
import AppointmentList from './pages/AppointmentList';
import AppointmentCreate from './pages/AppointmentCreate';
import ProfessionalList from './pages/ProfessionalList';
import PatientList from './pages/PatientList';
import Profile from './pages/Profile';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Rotas protegidas para profissionais */}
          <Route 
            path="/professional/dashboard" 
            element={user?.userType === 'professional' ? <ProfessionalDashboard /> : <Login />} 
          />
          <Route 
            path="/professional/appointments" 
            element={user?.userType === 'professional' ? <AppointmentList /> : <Login />} 
          />
          <Route 
            path="/professional/patients" 
            element={user?.userType === 'professional' ? <PatientList /> : <Login />} 
          />
          
          {/* Rotas protegidas para pacientes */}
          <Route 
            path="/patient/dashboard" 
            element={user?.userType === 'patient' ? <PatientDashboard /> : <Login />} 
          />
          <Route 
            path="/patient/appointments" 
            element={user?.userType === 'patient' ? <AppointmentList /> : <Login />} 
          />
          <Route 
            path="/patient/professionals" 
            element={user?.userType === 'patient' ? <ProfessionalList /> : <Login />} 
          />
          <Route 
            path="/patient/appointments/create" 
            element={user?.userType === 'patient' ? <AppointmentCreate /> : <Login />} 
          />
          
          {/* Rotas comuns */}
          <Route 
            path="/profile" 
            element={user ? <Profile /> : <Login />} 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App; 