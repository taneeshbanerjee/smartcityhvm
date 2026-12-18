import { useEffect, useRef, useState } from "react";
import { Download, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const LAUNCH_FILM_URL = "/TATTS-Smart-City-1080p.mp4";
export const LAUNCH_FILM_FILENAME = "TATTS-Smart-City-1080p.mp4";

export function LaunchFilmDialog() {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => () => videoRef.current?.pause(), []);

  const onOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setOpen(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="h-10 rounded-full border border-primary-foreground/25 bg-primary-foreground/15 px-4 font-semibold text-primary-foreground hover:bg-primary-foreground/25 hover:text-primary-foreground"
        >
          <Play />Watch launch film
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-2xl p-3 sm:p-5">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="font-display tracking-normal">TATTS Smart City launch film</DialogTitle>
          <DialogDescription>Watch the full-HD Smart City presentation with sound.</DialogDescription>
        </DialogHeader>
        {open && (
          <div className="overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              className="aspect-video w-full"
              src={LAUNCH_FILM_URL}
              controls
              playsInline
              preload="metadata"
              aria-label="TATTS Smart City launch film"
            >
              Your browser does not support this video. Use the download link below to watch it.
            </video>
          </div>
        )}
        <div className="flex justify-center sm:justify-start">
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <a href={LAUNCH_FILM_URL} download={LAUNCH_FILM_FILENAME}>
              <Download />Download MP4 · 19.34 MB
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
