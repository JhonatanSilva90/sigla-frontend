import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/app/routes/AppRoutes";
import { NotificationProvider } from "@/shared/notifications";

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AppRoutes />
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;
