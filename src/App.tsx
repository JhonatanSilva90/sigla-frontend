import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/app/routes/AppRoutes";
import { AuthProvider } from "@/shared/auth/AuthContext";
import { NotificationProvider } from "@/shared/notifications";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
