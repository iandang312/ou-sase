import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ getMe: vi.fn() }));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    getMe: () => h.getMe(),
  };
});

import { TOKEN_KEY } from "@/lib/api";
import { AuthProvider, useAuth } from "@/lib/useAuth";

function Probe() {
  const { loading, user, isStaff, isAdmin } = useAuth();
  if (loading) return <p>loading</p>;
  if (!user) return <p>signed-out</p>;
  return <p>{`${user.role}:${String(isStaff)}:${String(isAdmin)}`}</p>;
}

const exec = {
  id: "u1",
  email: "jane@ou.edu",
  displayName: "Jane",
  role: "exec" as const,
  active: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

beforeEach(() => {
  localStorage.clear();
  h.getMe.mockReset();
});
afterEach(cleanup);

describe("AuthProvider / useAuth", () => {
  it("loads the session once for many consumers", async () => {
    localStorage.setItem(TOKEN_KEY, "token");
    h.getMe.mockResolvedValue(exec);
    render(
      <AuthProvider>
        <Probe />
        <Probe />
        <Probe />
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getAllByText("exec:true:false")).toHaveLength(4);
    });
    expect(h.getMe).toHaveBeenCalledTimes(1);
  });

  it("treats a member as signed in but not staff", async () => {
    localStorage.setItem(TOKEN_KEY, "token");
    h.getMe.mockResolvedValue({ ...exec, role: "member" });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("member:false:false")).toBeInTheDocument();
    });
  });

  it("marks an admin and clears a rejected token", async () => {
    localStorage.setItem(TOKEN_KEY, "token");
    h.getMe.mockResolvedValue({ ...exec, role: "admin" });
    const { unmount } = render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("admin:true:true")).toBeInTheDocument();
    });
    unmount();

    h.getMe.mockRejectedValue(new Error("nope"));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("signed-out")).toBeInTheDocument();
    });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("stays signed out when there is no token", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("signed-out")).toBeInTheDocument();
    });
    expect(h.getMe).not.toHaveBeenCalled();
  });

  it("throws a clear error outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});
