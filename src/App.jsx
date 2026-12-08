import { Route, Routes, useLocation } from "react-router-dom";
import Shell from "./components/Shell";
import { StoreProvider, useStore } from "./state";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Master from "./pages/Master";
import Tailor from "./pages/Tailor";
import Builder from "./pages/Builder";
import Ats from "./pages/Ats";
import Parse from "./pages/Parse";
import Cover from "./pages/Cover";
import Interview from "./pages/Interview";
import Queue from "./pages/Queue";
import Templates from "./pages/Templates";
import Settings from "./pages/Settings";

function Frame() {
  const { pathname } = useLocation();
  const { toast } = useStore();
  const page = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/master" element={<Master />} />
      <Route path="/tailor" element={<Tailor />} />
      <Route path="/builder" element={<Builder />} />
      <Route path="/ats" element={<Ats />} />
      <Route path="/parse" element={<Parse />} />
      <Route path="/cover" element={<Cover />} />
      <Route path="/interview" element={<Interview />} />
      <Route path="/queue" element={<Queue />} />
      <Route path="/templates" element={<Templates />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );

  return (
    <>
      {pathname === "/" ? page : <Shell>{page}</Shell>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Frame />
    </StoreProvider>
  );
}
