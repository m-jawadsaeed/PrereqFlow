import { BrowserRouter, Routes, Route, Link, Outlet } from "react-router-dom";
import { HomePage } from "@/pages/HomePage";
import { FlowPage } from "@/pages/FlowPage";
import { CourseDetailPage } from "@/pages/CourseDetailPage";

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="mx-auto flex h-12 max-w-5xl items-center px-4">
          <Link to="/" className="flex items-center gap-2 text-base font-bold text-gray-800">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gray-800 text-white text-xs font-bold">CS</span>
            CourseGraph
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6"><Outlet /></main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/flow" element={<FlowPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
