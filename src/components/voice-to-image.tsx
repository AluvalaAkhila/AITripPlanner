
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Mic, MicOff, Wand2 } from 'lucide-react';
import { textToImageAction, discoverLocationAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { VoiceAssistant } from './voice-assistant';

// Polyfill for SpeechRecognition
const SpeechRecognition =
  (typeof window !== 'undefined' &&
    (window.SpeechRecognition || (window as any).webkitSpeechRecognition)) ||
  null;

export function VoiceToImage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript((prev) => prev + finalTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        toast({
            variant: 'destructive',
            title: 'Voice Error',
            description: `An error occurred: ${event.error}`,
        });
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      }

      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
    }
  }, [toast]);

  const handleToggleRecording = () => {
    if (!recognitionRef.current) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      setImageUrl(null);
      setDescription(null);
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleGenerateImage = async () => {
    if (!transcript) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please record a description first.',
      });
      return;
    }

    setIsLoading(true);
    setImageUrl(null);
    setDescription(null);

    try {
      // Step 1: Generate image from text
      const imageResponse = await textToImageAction({ prompt: transcript });
      if (imageResponse.error || !imageResponse.result?.imageUrl) {
        toast({
          variant: 'destructive',
          title: 'Image Generation Failed',
          description: imageResponse.error || 'Could not generate image.',
        });
        setIsLoading(false);
        return;
      }
      
      const newImageUrl = imageResponse.result.imageUrl;
      setImageUrl(newImageUrl);

      // Step 2: Identify the location from the generated image
      const descriptionResponse = await discoverLocationAction(newImageUrl);
       if (descriptionResponse.error || !descriptionResponse.description) {
         toast({
            variant: 'destructive',
            title: 'Image Analysis Failed',
            description: descriptionResponse.error || 'Could not identify the generated image.',
        });
       } else {
         setDescription(descriptionResponse.description);
       }

    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred during the process.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isSupported) {
    return (
        <Card className="shadow-lg">
            <CardHeader>
                 <CardTitle className="text-2xl flex items-center gap-2">
                    <Mic /> Voice-to-Vision
                </CardTitle>
                <CardDescription>
                    This feature is not supported by your browser. Please try Chrome or Safari.
                </CardDescription>
            </CardHeader>
        </Card>
    )
  }


  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Mic /> Voice-to-Vision
          </CardTitle>
          <CardDescription>
            Use your voice to describe a scene, then let our AI visualize it and tell you about it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={handleToggleRecording}
              size="lg"
              variant={isRecording ? 'destructive' : 'outline'}
              className="rounded-full w-24 h-24"
            >
              {isRecording ? <MicOff size={40} /> : <Mic size={40} />}
            </Button>
            <p className="text-sm text-muted-foreground">
              {isRecording ? 'Recording... Click to stop.' : 'Click to start recording.'}
            </p>
          </div>

          {transcript && (
            <div className="space-y-4">
              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle>Your Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="italic">"{transcript}"</p>
                </CardContent>
              </Card>
              <div className="flex justify-center">
                 <Button onClick={handleGenerateImage} disabled={isLoading || isRecording}>
                    {isLoading ? (
                        <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                        </>
                    ) : (
                        <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate & Describe
                        </>
                    )}
                 </Button>
              </div>
            </div>
          )}

          {isLoading && !imageUrl && (
            <div className="text-center text-muted-foreground p-8">
              <p className="mb-4">Creating your vision... This may take a moment.</p>
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          )}

          {imageUrl && (
            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle>Generated Image</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                    <Image src={imageUrl} alt={transcript} layout="fill" objectFit="contain" />
                </div>
              </CardContent>
            </Card>
          )}

           {isLoading && imageUrl && !description && (
            <div className="text-center text-muted-foreground p-8">
              <p className="mb-4">Analyzing the new image...</p>
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          )}

          {description && (
            <Card className="bg-muted/50">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>About the Image</CardTitle>
                        <VoiceAssistant textToRead={description} />
                    </div>
                </CardHeader>
                <CardContent>
                    <p>{description}</p>
                </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
