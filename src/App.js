import { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { BrowserRouter as Router, Routes, Route, Navigate  } from 'react-router-dom';
import AppNavbar from './components/AppNavbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Logout from './pages/Logout';
import Home from './pages/Home';
import Workouts from './pages/Workouts';
import './App.css';
import UserProvider from './context/UserContext';

function App() {
  const hasToken = !!localStorage.getItem('token');
  const [user, setUser] = useState({ id: hasToken ? 'temp' : null, isAdmin: false });
  const [authLoading, setAuthLoading] = useState(hasToken);

  const unsetUser = () => {
    localStorage.removeItem('token');
    setUser({ id: null, isAdmin: false });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser({ id: null, isAdmin: false });
      setAuthLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch('https://fitness-api-1737.onrender.com/users/details', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        const id = data?.user?._id ?? data?._id ?? null;
        const isAdmin = data?.user?.isAdmin ?? data?.isAdmin ?? false;

        if (id) setUser({ id, isAdmin });
        else {
          localStorage.removeItem('token');
          setUser({ id: null, isAdmin: false });
        }
      } catch {
        localStorage.removeItem('token');
        setUser({ id: null, isAdmin: false });
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  return (
    <UserProvider value={{ user, setUser, unsetUser, authLoading }}>
      <Router>
        <AppNavbar />
        <main className="app-content">
          <Container fluid className="py-4">
            <Routes>
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/logout" element={<Logout />} />
              <Route path="/" element={<Home />} />
              <Route path="/workouts" element={user?.id ? <Workouts /> : <Navigate to="/login" replace />} />
            </Routes>
          </Container>
        </main>
      </Router>
    </UserProvider>
  );
}

export default App;
