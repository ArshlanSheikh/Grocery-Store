import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from '../common/CartDrawer';

const CustomerLayout = () => (
  <div className="min-h-screen flex flex-col bg-surface">
    <Navbar />
    <main className="flex-1 min-w-0">
      <Outlet />
    </main>
    <Footer />
    <CartDrawer />
  </div>
);

export default CustomerLayout;
