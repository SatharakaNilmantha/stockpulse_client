# StockPulse Frontend

A modern, responsive, role-based warehouse inventory and order management frontend built with **React**, **Vite**, **Tailwind CSS**, and **React Icons**.

Faithfully translated from the official `stockpulse-ui` HTML designs and design tokens, following the architecture and folder conventions of `cosmatic-Management-Frontend`.

---

## Architecture Overview

```
stockpulse_Frontend/
├── public/
│   ├── logo-light.jpeg
│   └── logo-dark.jpeg
├── src/
│   ├── Components/
│   │   ├── BrandLogoComponent/
│   │   │   └── BrandLogo.jsx
│   │   ├── FooterComponent/
│   │   │   ├── FooterComponent.jsx
│   │   │   └── FooterComponent.css
│   │   ├── HeaderComponent/
│   │   │   ├── HeaderComponent.jsx
│   │   │   └── HeaderComponent.css
│   │   ├── IconComponent/
│   │   │   └── Icon.jsx
│   │   ├── LoadingComponent/
│   │   │   └── LoadingComponent.jsx
│   │   ├── ModalComponent/
│   │   │   └── Modal.jsx
│   │   ├── PopupMessageComponent/
│   │   │   └── PopupMessage.jsx
│   │   └── ThemeToggleComponent/
│   │       └── ThemeToggle.jsx
│   ├── Context/
│   │   ├── AuthContext.jsx
│   │   ├── CartContext.jsx
│   │   └── ThemeContext.jsx
│   ├── Images/
│   │   └── logo/
│   │       ├── logo-light.jpeg
│   │       ├── logo-dark.jpeg
│   │       └── logo-slate.jpeg
│   ├── Pages/
│   │   ├── AboutPage/
│   │   │   └── AboutPage.jsx
│   │   ├── AdminPage/
│   │   │   └── AdminPage.jsx
│   │   ├── BuyerPage/
│   │   │   └── BuyerPage.jsx
│   │   ├── ContactPage/
│   │   │   └── ContactPage.jsx
│   │   ├── ForgotPasswordPage/
│   │   │   └── ForgotPasswordPage.jsx
│   │   ├── HomePage/
│   │   │   └── HomePage.jsx
│   │   ├── LoginPage/
│   │   │   └── LoginPage.jsx
│   │   ├── ManagerPage/
│   │   │   └── ManagerPage.jsx
│   │   ├── OtpVerifyPage/
│   │   │   └── OtpVerifyPage.jsx
│   │   ├── ResetPasswordPage/
│   │   │   └── ResetPasswordPage.jsx
│   │   ├── ServicesPage/
│   │   │   └── ServicesPage.jsx
│   │   └── StyleGuidePage/
│   │       └── StyleGuidePage.jsx
│   ├── Services/
│   │   ├── api.js
│   │   ├── orderService.js
│   │   ├── productService.js
│   │   └── userService.js
│   ├── styles/
│   │   ├── auth.css
│   │   ├── industrial.css
│   │   └── style.css
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Features

- **Pixel-Accurate UI/UX**: Reproduces all 12 design screens from `stockpulse-ui` with zero deviation.
- **Intelligent Indigo Design System**: Defined via CSS tokens (`--bg`, `--surface`, `--primary`, `--text`, `--accent`, `--ok`, `--warn`, `--bad`).
- **Complete Light & Dark Theme Support**: Seamless toggle with persistence in `localStorage` and automatic logo adaptation (`logo-light.jpeg` and `logo-dark.jpeg`).
- **Fully Responsive**: Optimized for desktop, laptop, tablet, and mobile views.
- **Role-Based Portals**:
  - **Administrator Portal** (`/admin`): Dashboard overview with KPI cards, user management with role controls, microservice health monitor, notification logs with retry, platform settings, and profile activity.
  - **Warehouse Manager Console** (`/manager`): Real-time inventory overview, catalogue management, stock level adjustments with reason tracking, category manager, stock movements audit log, order fulfilment flow, and alerts.
  - **Trade Buyer Shop** (`/buyer`): Interactive product catalogue with live search and category chips filter, slide-out cart drawer, stock reservation checkout flow, 4-step order delivery tracking timeline, notifications drawer, and buyer profile.
- **Complete Authentication Flow**:
  - Sign in with role selector tab (Buyer, Manager, Admin).
  - Public Buyer sign up with validation.
  - 3-step Password Recovery: Forgot Password -> 6-digit OTP verification -> Password strength meter & Reset confirmation.
- **Backend Ready**: Configured for Spring Boot microservices backend via API Gateway proxy on port 8080 (`/api/auth`, `/api/users`, `/api/products`, `/api/categories`, `/api/orders`).

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```
