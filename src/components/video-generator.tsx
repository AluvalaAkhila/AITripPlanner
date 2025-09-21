'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, Loader2, Wand2, Film } from 'lucide-react';
import { generateVideoAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Input } from './ui/input';
import { Label } from './ui/label';

export function VideoGenerator() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  });

  const handleGeneration = async () => {
    if (!file || !prompt) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please upload an image and provide a prompt.',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Image = reader.result as string;
        const response = await generateVideoAction({ imageDataUri: base64Image, prompt });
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
      };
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
    setFile(null);
    setPreview(null);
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
            Bring your images to life! Upload a photo, describe the motion you want to see, and let our AI generate a short video.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!preview && (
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
                  ? 'Drop the image here ...'
                  : "Drag 'n' drop an image here, or click to select one"}
              </p>
            </div>
          )}

          {preview && (
            <div className="space-y-4">
              <div className="relative w-full max-w-md mx-auto aspect-video overflow-hidden rounded-lg">
                <Image src={preview} alt="Image preview" layout="fill" objectFit="contain" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prompt">Animation Prompt</Label>
                <Input
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 'make the clouds move', 'gentle zoom in'"
                />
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
