import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import RouteTitle from "./RouteTitle";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteTitle />
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;