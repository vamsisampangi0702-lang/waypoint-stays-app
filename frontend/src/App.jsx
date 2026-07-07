import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ListingDetail from './pages/ListingDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MyTrips from './pages/MyTrips';
import HostDashboard from './pages/HostDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-paper">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/listings/:id" element={<ListingDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/trips" element={<MyTrips />} />
              <Route path="/host" element={<HostDashboard />} />
            </Routes>
          </main>
          <footer className="bg-ink text-paper/60 text-center text-xs font-mono py-6">
            Waypoint — a demo stays app built on Claude
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
