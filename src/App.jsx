import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import LoginForm from "./pages/LoginForm";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Obras from "./pages/Obras";
import Employees from "./pages/Employees";
import Messages from "./pages/Messages";
import HomeDefault from "./pages/HomeDefault";
import FilesPage from "./pages/Files";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginForm />} />
      <Route path="/home" element={<Home />}>
        <Route index element={<HomeDefault />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="obras" element={<Obras />} />
        <Route path="employees" element={<Employees />} />
        <Route path="messages" element={<Messages />} />
        <Route path="files" element={<FilesPage />} />
      </Route>
    </Routes>
  );
}

export default App;
