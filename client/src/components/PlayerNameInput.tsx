import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { User } from "lucide-react";

interface PlayerNameInputProps {
  onSubmit: (name: string) => void;
  defaultName?: string;
  title?: string;
  subtitle?: string;
}

export default function PlayerNameInput({ 
  onSubmit, 
  defaultName = "", 
  title = "Enter Your Name",
  subtitle = "Your name will appear on the leaderboard"
}: PlayerNameInputProps) {
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      setError("Please enter your name");
      return;
    }
    
    if (trimmedName.length > 50) {
      setError("Name must be 50 characters or less");
      return;
    }
    
    setError("");
    onSubmit(trimmedName);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <Card className="bg-gray-800/90 border-gray-700">
      <CardHeader className="text-center">
        <CardTitle className="text-white flex items-center justify-center gap-2">
          <User className="h-5 w-5 text-blue-400" />
          {title}
        </CardTitle>
        {subtitle && (
          <p className="text-gray-300 text-sm">{subtitle}</p>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter your name..."
              className="text-center text-lg bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              autoFocus
              maxLength={50}
            />
            {error && (
              <p className="text-red-400 text-sm mt-2 text-center">{error}</p>
            )}
          </div>
          
          <Button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2"
            disabled={!name.trim()}
          >
            Continue
          </Button>
        </form>
        
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => onSubmit("Anonymous")}
            className="text-sm text-gray-400 hover:text-gray-300 underline"
          >
            Play as guest
          </button>
        </div>
      </CardContent>
    </Card>
  );
}