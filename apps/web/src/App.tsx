import { Link, Route, Routes } from "react-router-dom";
import FlowListPage from "./pages/FlowListPage";
import BuilderPage from "./pages/BuilderPage";
import ResultsPage from "./pages/ResultsPage";

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-title">
          EasyTest
        </Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<FlowListPage />} />
          <Route path="/flows/:id/edit" element={<BuilderPage />} />
          <Route path="/flows/:id/results" element={<ResultsPage />} />
        </Routes>
      </main>
    </div>
  );
}
