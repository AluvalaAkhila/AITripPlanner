
'use client';

import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Loader2, Mic, Pause, Play } from 'lucide-react';
import { textToSpeechAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

type VoiceAssistantProps = {
  textToRead: string;
};

export function VoiceAssistant({ textToRead }: VoiceAssistantProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const handleTogglePlay = async () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }
    
    if (!textToRead) {
        toast({
            variant: 'destructive',
            title: 'Nothing to read',
            description: 'There is no text to convert to speech.',
        });
        return;
    }

    setIsLoading(true);
    try {
      const { result, error } = await textToSpeechAction({ text: textToRead });
      if (error || !result?.audioUrl) {
        toast({
          variant: 'destructive',
          title: 'Speech Generation Failed',
          description: error || 'Could not generate audio. Please try again.',
        });
      } else {
        setAudioUrl(result.audioUrl);
        // The audio element needs to be created and played in the browser
        const audio = new Audio(result.audioUrl);
        audioRef.current = audio;
        audio.play();
        setIsPlaying(true);
        audio.onended = () => {
            setIsPlaying(false);
            setAudioUrl(null); // Reset to allow re-generation
        }
      }
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleTogglePlay} variant="outline" size="icon" className="h-8 w-8">
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <Pause className="h-4 w-4" />
      ) : audioUrl ? (
        <Play className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
      <span className="sr-only">Read aloud</span>
    </Button>
  );
}
