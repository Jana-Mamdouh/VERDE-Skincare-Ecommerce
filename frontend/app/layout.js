import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StoreProvider from '../components/StoreProvider';
export const metadata = { title: 'VERDÉ — Everyday skincare rituals', description: 'Discover simple skincare essentials for your daily ritual.' };
export default function RootLayout({ children }) {
  return <html lang="en"><body><StoreProvider><Navbar/><main>{children}</main><Footer/></StoreProvider></body></html>;
}
