import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LaunchFilmDialog } from "@/components/launch-film-dialog";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Launch film dialog", () => {
  it("loads metadata only after opening and keeps native playback controls", () => {
    render(<LaunchFilmDialog />);

    expect(screen.queryByLabelText("TATTS Smart City launch film", { selector: "video" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Watch launch film" }));

    const video = screen.getByLabelText("TATTS Smart City launch film", { selector: "video" });
    expect(video).toHaveAttribute("src", "/TATTS-Smart-City-1080p.mp4");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).not.toHaveAttribute("autoplay");
    expect(video).not.toHaveAttribute("muted");
  });

  it("offers the exact same-origin MP4 download", () => {
    render(<LaunchFilmDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Watch launch film" }));

    const download = screen.getByRole("link", { name: "Download MP4 · 19.34 MB" });
    expect(download).toHaveAttribute("href", "/TATTS-Smart-City-1080p.mp4");
    expect(download).toHaveAttribute("download", "TATTS-Smart-City-1080p.mp4");
  });

  it("pauses, rewinds and removes the video when closed", () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<LaunchFilmDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Watch launch film" }));
    const video = screen.getByLabelText("TATTS Smart City launch film", { selector: "video" }) as HTMLVideoElement;
    video.currentTime = 12;

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
    expect(screen.queryByLabelText("TATTS Smart City launch film", { selector: "video" })).toBeNull();
  });
});
