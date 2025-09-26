import { useAudio, type MusicTrack } from "../lib/stores/useAudio";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export default function MusicSelector() {
  const { 
    availableTracks, 
    currentTrackId, 
    switchTrack,
    isMuted,
    toggleMute 
  } = useAudio();

  const handleTrackChange = (trackId: string) => {
    switchTrack(trackId);
  };

  const currentTrack = availableTracks.find(track => track.id === currentTrackId);

  return (
    <div className="space-y-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Background Music</h3>
        <Button
          onClick={toggleMute}
          variant="outline"
          size="sm"
          className="border-gray-600 text-gray-300 hover:bg-gray-700"
        >
          {isMuted ? "🔇 Unmute" : "🔊 Mute"}
        </Button>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-gray-300">Select Music Track:</label>
        <Select value={currentTrackId} onValueChange={handleTrackChange}>
          <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="Choose music..." />
          </SelectTrigger>
          <SelectContent className="bg-gray-700 border-gray-600">
            {availableTracks.map((track: MusicTrack) => (
              <SelectItem 
                key={track.id} 
                value={track.id}
                className="text-white hover:bg-gray-600 focus:bg-gray-600"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{track.name}</span>
                  <span className="text-xs text-gray-400">{track.description}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentTrack && (
        <div className="text-sm text-gray-400">
          Currently playing: <span className="text-white font-medium">{currentTrack.name}</span>
        </div>
      )}
    </div>
  );
}