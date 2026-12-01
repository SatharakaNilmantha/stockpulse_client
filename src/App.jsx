import React from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import './App.css';

// Context Providers
import { ThemeProvider } from './Context/ThemeContext';
import { AuthProvider } from './Context/AuthContext';
import { CartProvider } from './Context/CartContext';

// Global Components
import PopupMessage from './Components/PopupMessageComponent/PopupMessage';

// Pages
import HomePage from './Pages/HomePage/HomePage';
import AboutPage from './Pages/AboutPage/AboutPage';
import ServicesPage from './Pages/ServicesPage/ServicesPage';
import ContactPage from './Pages/ContactPage/ContactPage';
import StyleGuidePage from './Pages/StyleGuidePage/StyleGuidePage';
import LoginPage from './Pages/LoginPage/LoginPage';
import ForgotPasswordPage from './Pages/ForgotPasswordPage/ForgotPasswordPage';
import OtpVerifyPage from './Pages/OtpVerifyPage/OtpVerifyPage';
import ResetPasswordPage from './Pages/ResetPasswordPage/ResetPasswordPage';
import AdminPage from './Pages/AdminPage/AdminPage';
import ManagerPage from './Pages/ManagerPage/ManagerPage';
import BuyerPage from './Pages/BuyerPage/BuyerPage';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <PopupMessage />
            <Routes>
              {/* Public Marketing & Info Pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/styleguide" element={<StyleGuidePage />} />

              {/* Authentication Flow Pages */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<LoginPage />} />
              <Route path="/forgot" element={<ForgotPasswordPage />} />
              <Route path="/otp" element={<OtpVerifyPage />} />
              <Route path="/reset" element={<ResetPasswordPage />} />

              {/* Role-based Portals */}
              <Route path="/admin/*" element={<AdminPage />} />
              <Route path="/manager/*" element={<ManagerPage />} />
              <Route path="/buyer/*" element={<BuyerPage />} />

              {/* Fallback to Home */}
              <Route path="*" element={<HomePage />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
