import { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context";

interface Options {
  route?: string;
  withAuth?: boolean;
}

export function renderWithRouter(
  ui: ReactElement,
  { route = "/", withAuth = false }: Options = {}
) {
  const tree = (
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="*" element={ui} />
        <Route path="/login" element={<h1>Login route</h1>} />
        <Route path="/dashboard" element={<h1>Dashboard route</h1>} />
      </Routes>
    </MemoryRouter>
  );
  return render(withAuth ? <AuthProvider>{tree}</AuthProvider> : tree);
}
