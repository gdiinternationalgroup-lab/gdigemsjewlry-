// @vitest-environment jsdom
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

// These mocks exercise the UI only. They are not Supabase/TOTP end-to-end tests.
const s = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn(), getUser: vi.fn(), list: vi.fn(), enroll: vi.fn(), challenge: vi.fn(), verify: vi.fn(), aal: vi.fn(), unenroll: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: s.replace, refresh: s.refresh }) }));
vi.mock("next/link", () => ({ default: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a> }));
vi.mock("@gdi/supabase/client", () => ({ createBrowserSupabaseClient: () => ({ auth: { getUser: s.getUser, mfa: { listFactors: s.list, enroll: s.enroll, challenge: s.challenge, verify: s.verify, getAuthenticatorAssuranceLevel: s.aal, unenroll: s.unenroll } } }) }));
import Mfa from "./page";

beforeEach(() => {
  vi.resetAllMocks();
  s.getUser.mockResolvedValue({ data: { user: { id: "synthetic" } }, error: null });
  s.list.mockResolvedValue({ data: { totp: [] }, error: null });
  s.enroll.mockResolvedValue({ data: { id: "new", totp: { qr_code: "data:image/png;base64,c3ludGhldGlj", secret: "SYNTHETIC" } }, error: null });
  s.challenge.mockResolvedValue({ data: { id: "challenge" }, error: null });
  s.verify.mockResolvedValue({ error: null });
  s.aal.mockResolvedValue({ data: { currentLevel: "aal2" }, error: null });
});
afterEach(cleanup);

it("shows the synthetic QR and continues only after verification and AAL2", async () => {
  render(<Mfa />);
  fireEvent.click(await screen.findByRole("button", { name: "Set up an authenticator" }));
  expect(await screen.findByAltText("One-time authenticator enrollment QR")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Verify and continue" }));
  await waitFor(() => expect(s.replace).toHaveBeenCalledWith("/dashboard"));
  expect(s.verify).toHaveBeenCalledWith({ factorId: "new", challengeId: "challenge", code: "123456" });
  expect(s.aal).toHaveBeenCalled();
  expect(s.unenroll).not.toHaveBeenCalled();
  expect(screen.queryByAltText("One-time authenticator enrollment QR")).toBeNull();
});

it("denies redirect for invalid verification and for an AAL1 session", async () => {
  s.aal.mockResolvedValue({ data: { currentLevel: "aal1" }, error: null });
  render(<Mfa />);
  fireEvent.click(await screen.findByRole("button", { name: "Set up an authenticator" }));
  await screen.findByLabelText("Authenticator code");
  s.verify.mockResolvedValueOnce({ error: new Error("invalid") });
  fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Verify and continue" }));
  await screen.findByRole("alert");
  expect(s.replace).not.toHaveBeenCalled();
  expect(s.aal).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Verify and continue" }));
  await screen.findByText(/secure session could not be confirmed/);
  expect(s.replace).not.toHaveBeenCalled();
  expect(screen.queryByAltText("One-time authenticator enrollment QR")).toBeNull();
});

it("prioritizes an existing verified factor and does not remove it", async () => {
  s.list.mockResolvedValue({ data: { totp: [{ id: "pending", status: "unverified" }, { id: "verified", status: "verified" }] }, error: null });
  render(<Mfa />);
  await screen.findByLabelText("Authenticator code");
  expect(s.challenge).toHaveBeenCalledWith({ factorId: "verified" });
  expect(s.enroll).not.toHaveBeenCalled();
  expect(s.unenroll).not.toHaveBeenCalled();
});
