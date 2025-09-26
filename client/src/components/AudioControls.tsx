import { useAudio } from "../lib/stores/useAudio";
import { Button } from "./ui/button";
import { Volume2, VolumeX } from "lucide-react";

export default function AudioControls() {
  const { isMuted, toggleMute } = useAudio();

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={toggleMute}
        variant="outline"
        size="sm"
        className="border-gray-600 text-gray-300 hover:bg-gray-700"
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        {isMuted ? 'Unmute' : 'Mute'} Music
      </Button>
      <div className="text-xs text-gray-400">
        🎵 Pink Floyd - Money
      </div>
    </div>
  );
}
