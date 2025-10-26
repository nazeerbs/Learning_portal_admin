import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import MentorPage from "./components/MentorPage";
import ChatBotWidget from "./components/ChatBotWidget";
import ProfileSettings from "./components/ProfileSettings";
import Login from "./Login";

function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/mentor" element={<MentorPage />} />
            <Route path="/profile-settings" element={<ProfileSettings />} />
          </Routes>
        </div>

        {/* Chatbot Widget */}
        <ChatBotWidget />
      </div>
    </Router>
  );
}

export default App;
