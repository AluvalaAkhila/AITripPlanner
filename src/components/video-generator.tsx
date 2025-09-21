'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, Loader2, Wand2, Film, Lightbulb } from 'lucide-react';
import { generateVideoAction, suggestVideoPromptAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Input } from './ui/input';
import { Label } from './ui/label';

export function VideoGenerator() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFiles(acceptedFiles);
      setResult(null);
      const newPreviews: string[] = [];
      acceptedFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result as string);
          if (newPreviews.length === acceptedFiles.length) {
            setPreviews(newPreviews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true,
  });

  const handleSuggestPrompt = async () => {
    if (previews.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please upload at least one image to get a suggestion.',
      });
      return;
    }
    setIsSuggesting(true);
    try {
      const response = await suggestVideoPromptAction({ imageDataUris: previews });
      if (response.error || !response.result?.suggestion) {
        toast({
          variant: 'destructive',
          title: 'Suggestion Failed',
          description: response.error || 'Could not suggest a prompt.',
        });
      } else {
        setPrompt(response.result.suggestion);
      }
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred while suggesting a prompt.',
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleGeneration = async () => {
    if (files.length === 0 || !prompt) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please upload images and provide a prompt.',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
        const response = await generateVideoAction({ imageDataUris: previews, prompt });
        if (response.error) {
          toast({
            variant: 'destructive',
            title: 'Video Generation Failed',
            description: response.error,
          });
        } else if (response.result?.videoUrl) {
          setResult(response.result.videoUrl);
          toast({
              title: 'Video Generated!',
              description: 'Your video has been successfully created.',
          })
        }
        setIsLoading(false);
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred during video generation.',
      });
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setFiles([]);
    setPreviews([]);
    setResult(null);
    setPrompt('');
  };

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Film /> AI Video Generator
          </CardTitle>
          <CardDescription>
            Bring your images to life! Upload one or more photos, describe the motion you want to see, and let our AI generate a short video.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {previews.length === 0 && (
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors ${
                isDragActive ? 'border-primary bg-primary/10' : 'border-border'
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="w-12 h-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                {isDragActive
                  ? 'Drop the image(s) here ...'
                  : "Drag 'n' drop images here, or click to select"}
              </p>
            </div>
          )}

          {previews.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {previews.map((src, index) => (
                    <div key={index} className="relative aspect-video w-full overflow-hidden rounded-lg">
                        <Image src={src} alt={`Image preview ${index + 1}`} layout="fill" objectFit="contain" />
                    </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="prompt">Animation Prompt</Label>
                <div className="flex gap-2">
                    <Input
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'make the clouds move', 'gentle zoom in'"
                    />
                    <Button onClick={handleSuggestPrompt} variant="outline" disabled={isSuggesting || isLoading}>
                        {isSuggesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
                        <span className="sr-only">Suggest Prompt</span>
                    </Button>
                </div>
              </div>
              <div className="flex justify-center gap-4">
                <Button onClick={handleGeneration} disabled={isLoading || !prompt}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Video...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Generate
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleClear} disabled={isLoading}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          {isLoading && !result && (
            <div className="text-center text-muted-foreground p-8">
              <p className='mb-4'>Generating your video. This may take up to a minute...</p>
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          )}

          {result && (
            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle>Generated Video</CardTitle>
              </CardHeader>
              <CardContent>
                <video
                  src={result}
                  controls
                  className="w-full rounded-md"
                  autoPlay
                  loop
                />
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
