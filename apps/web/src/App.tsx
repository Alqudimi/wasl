import { Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Requests } from './pages/Requests';
import { RequestDetails } from './pages/RequestDetails';
import { SubmitRequest } from './pages/SubmitRequest';
import { Compatibility } from './pages/Compatibility';
import { Eligibility } from './pages/Eligibility';
import { DonorCard } from './pages/DonorCard';
import { About } from './pages/About';

/** مسار التطبيق — صفحات سبع تحت هيكل واحد RTL. */
export default function App(): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/requests/:id" element={<RequestDetails />} />
          <Route path="/submit" element={<SubmitRequest />} />
          <Route path="/compatibility" element={<Compatibility />} />
          <Route path="/eligibility" element={<Eligibility />} />
          <Route path="/donor-card" element={<DonorCard />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
