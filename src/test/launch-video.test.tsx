import type { ComponentType } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/launch-video";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/">{children}</a>,
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const Page = Route.options.component as ComponentType;

describe("Launch films", () => {
  it("uses the revised Team TATTS sources and downloads for both films", () => {
    render(<Page />);
    expect(screen.getByLabelText("Launch video · 1 minute", { selector: "video" })).toHaveAttribute("src", "/Team-TATTS-1min.mp4");
    expect(screen.getByLabelText("TATTS Exhibition Film · 3 minutes", { selector: "video" })).toHaveAttribute("src", "/Team-TATTS-3min.mp4");
    expect(screen.getByRole("link", { name: "Download MP4 · 27.90 MB" })).toHaveAttribute("download", "Team-TATTS-1min.mp4");
    expect(screen.getByRole("link", { name: "Download MP4 · 29.61 MB" })).toHaveAttribute("download", "Team-TATTS-3min.mp4");
  });

  it("pauses the other film in either direction when a player starts", () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<Page />);
    const original = screen.getByLabelText("Launch video · 1 minute", { selector: "video" });
    const exhibition = screen.getByLabelText("TATTS Exhibition Film · 3 minutes", { selector: "video" });
    fireEvent.play(exhibition);
    expect(pause.mock.instances).toEqual([original]);
    pause.mockClear();
    fireEvent.play(original);
    expect(pause.mock.instances).toEqual([exhibition]);
  });
});