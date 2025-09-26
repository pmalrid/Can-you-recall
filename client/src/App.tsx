import { Suspense, useEffect } from "react";
import { useAudio } from "./lib/stores/useAudio";
import MemoryGame from "./components/MemoryGame";
import "@fontsource/inter";

function App() {
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Initialize audio files
    const backgroundMusic = new Audio("/sounds/background.mp3");
    const hitSound = new Audio("/sounds/hit.mp3");
    const successSound = new Audio("/sounds/success.mp3");

    // Configure background music
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.5;

    // Set audio in store
    setBackgroundMusic(backgroundMusic);
    setHitSound(hitSound);
    setSuccessSound(successSound);

    return () => {
      // Cleanup audio on unmount
      backgroundMusic.pause();
      backgroundMusic.src = '';
      hitSound.src = '';
      successSound.src = '';
    };
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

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
