import { Suspense, useEffect } from "react";
import { useAudio } from "./lib/stores/useAudio";
import MemoryGame from "./components/MemoryGame";
import "@fontsource/inter";

function App() {
  const { setHitSound, setSuccessSound, initializeMusicTracks } = useAudio();

  useEffect(() => {
    // Initialize audio files
    const hitSound = new Audio("/sounds/hit.mp3");
    const successSound = new Audio("/sounds/success.mp3");

    // Set audio in store
    setHitSound(hitSound);
    setSuccessSound(successSound);
    
    // Initialize music tracks
    initializeMusicTracks();

    return () => {
      // Cleanup audio on unmount
      hitSound.src = '';
      successSound.src = '';
    };
  }, [setHitSound, setSuccessSound, initializeMusicTracks]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-2xl">Loading Memory Game...</div>
        </div>
      }>
        <MemoryGame />
      </Suspense>
    </div>
  );
}

export default App;
