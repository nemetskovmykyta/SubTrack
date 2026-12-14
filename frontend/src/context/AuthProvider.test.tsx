import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AuthProvider } from "./AuthProvider";
import { useAuth } from "../hooks";
import { apiClient } from "../services";

function Probe() {
  const { user, isAuthenticated, isLoading, error, logout, updateProfile, register } = useAuth();
  return (
    <div>
      <span data-testid="user">{user?.name ?? "none"}</span>
      <span data-testid="auth">{String(isAuthenticated)}</span>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="error">{error ?? ""}</span>
      <button onClick={() => void logout()}>logout</button>
      <button onClick={() => void updateProfile({ name: "Renamed", email: "renamed@example.com" })}>
        update
      </button>
      <button onClick={() => void register({ name: "", email: "", password: "" })}>register</button>
    </div>
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("AuthProvider", () => {
  it("starts unauthenticated without token", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
    expect(screen.getByTestId("auth")).toHaveTextContent("false");
    expect(screen.getByTestId("user")).toHaveTextContent("none");
  });

  it("restores session from token and logs out", async () => {
    apiClient.setToken("stored-token");
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
    expect(screen.getByTestId("auth")).toHaveTextContent("true");

    fireEvent.click(screen.getByText("update"));
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent("Renamed"));

    fireEvent.click(screen.getByText("logout"));
    await waitFor(() => expect(screen.getByTestId("auth")).toHaveTextContent("false"));
    expect(apiClient.getToken()).toBeNull();
  });

  it("drops invalid token when /me fails", async () => {
    apiClient.setToken("bad-token");
    vi.spyOn(apiClient, "get").mockRejectedValue(new Error("Unauthorized"));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
    expect(screen.getByTestId("user")).toHaveTextContent("none");
    expect(apiClient.getToken()).toBeNull();
  });

  it("exposes errors from register and profile update", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue("bad");
    vi.spyOn(apiClient, "put").mockRejectedValue(new Error("Update failed"));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    fireEvent.click(screen.getByText("register"));
    await waitFor(() =>
      expect(screen.getByTestId("error")).toHaveTextContent("Failed to create account")
    );
    fireEvent.click(screen.getByText("update"));
    await waitFor(() => expect(screen.getByTestId("error")).toHaveTextContent("Update failed"));
    fireEvent.click(screen.getByText("logout"));
    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
  });
});
