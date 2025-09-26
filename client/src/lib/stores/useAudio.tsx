import { create } from "zustand";

export interface MusicTrack {
  id: string;
  name: string;
  file: string;
  description: string;
}

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  // Music selection
  availableTracks: MusicTrack[];
  currentTrackId: string;
  musicTracks: { [key: string]: HTMLAudioElement };
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  initializeMusicTracks: () => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
  switchTrack: (trackId: string) => void;
  playBackgroundMusic: () => void;
  stopBackgroundMusic: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  isMuted: false, // Start unmuted so music auto-plays
  
  // Music selection state
  availableTracks: [
    { id: 'money', name: 'Pink Floyd - Money', file: '/sounds/background.mp3', description: 'Classic rock with a money theme' },
    { id: 'success_loop', name: 'Success Melody', file: '/sounds/success.mp3', description: 'Upbeat and encouraging' },
    { id: 'silence', name: 'No Music', file: '', description: 'Play without background music' }
  ],
  currentTrackId: 'money',
  musicTracks: {},
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  
  initializeMusicTracks: () => {
    const { availableTracks, currentTrackId } = get();
    const tracks: { [key: string]: HTMLAudioElement } = {};
    
    availableTracks.forEach(track => {
      if (track.file) {
        const audio = new Audio(track.file);
        audio.loop = true;
        audio.volume = 0.5;
        tracks[track.id] = audio;
      }
    });
    
    // Set default background music to the current track
    const defaultTrack = tracks[currentTrackId];
    if (defaultTrack) {
      set({ 
        musicTracks: tracks, 
        backgroundMusic: defaultTrack 
      });
      console.log('Music tracks initialized:', Object.keys(tracks));
      console.log('Default track set to:', currentTrackId);
      
      // Auto-start the background music if not muted
      const { isMuted } = get();
      if (!isMuted) {
        defaultTrack.play().catch(error => {
          console.log("Auto-play prevented:", error);
        });
        console.log('Background music auto-started');
      }
    } else {
      set({ musicTracks: tracks });
      console.log('Music tracks initialized:', Object.keys(tracks));
    }
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    const newMutedState = !isMuted;
    
    // Just update the muted state
    set({ isMuted: newMutedState });
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
      }
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },
  
  switchTrack: (trackId: string) => {
    const { musicTracks, backgroundMusic, isMuted } = get();
    
    // Stop current background music
    if (backgroundMusic) {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
    }
    
    // Set new track
    set({ currentTrackId: trackId });
    
    if (trackId === 'silence') {
      set({ backgroundMusic: null });
      console.log("Switched to no music");
      return;
    }
    
    const newTrack = musicTracks[trackId];
    if (newTrack) {
      set({ backgroundMusic: newTrack });
      
      // Play if not muted
      if (!isMuted) {
        newTrack.currentTime = 0;
        newTrack.play().catch(error => {
          console.log("Background music play prevented:", error);
        });
      }
      
      console.log("Switched to track:", trackId);
    }
  },
  
  playBackgroundMusic: () => {
    const { backgroundMusic, isMuted } = get();
    if (backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(error => {
        console.log("Background music play prevented:", error);
      });
    }
  },
  
  stopBackgroundMusic: () => {
    const { backgroundMusic } = get();
    if (backgroundMusic) {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
    }
  }
}));
