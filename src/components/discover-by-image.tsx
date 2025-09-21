
'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, Loader2, Wand2 } from 'lucide-react';
import { discoverLocationAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { VoiceAssistant } from './voice-assistant';

export function DiscoverByImage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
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

  const handleDiscovery = async () => {
    if (!file) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Please upload an image first.',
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
            const response = await discoverLocationAction(base64Image);
            if (response.error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: response.error,
                });
            } else {
                setResult(response.description || 'Could not identify the location.');
            }
            setIsLoading(false);
        }
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
       setIsLoading(false);
    }
  };

  const handleClear = () => {
      setFile(null);
      setPreview(null);
      setResult(null);
  }

  return (
    <div className="w-full max-w-5xl animate-in fade-in-50 duration-500">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Discover by Image</CardTitle>
          <CardDescription>Upload a photo of a place, and our AI will try to identify it and tell you more about it.</CardDescription>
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
                {isDragActive ? 'Drop the image here ...' : "Drag 'n' drop an image here, or click to select one"}
              </p>
            </div>
          )}

          {preview && (
            <div className="space-y-4">
                <div className="relative w-full max-w-md mx-auto aspect-video overflow-hidden rounded-lg">
                    <Image src={preview} alt="Image preview" layout="fill" objectFit="contain" />
                </div>
                <div className="flex justify-center gap-4">
                    <Button onClick={handleDiscovery} disabled={isLoading}>
                    {isLoading ? (
                        <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Discovering...
                        </>
                    ) : (
                        <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Discover
                        </>
                    )}
                    </Button>
                     <Button variant="outline" onClick={handleClear} disabled={isLoading}>Clear Image</Button>
                </div>
            </div>
          )}
          
          {isLoading && !result && (
             <div className="text-center text-muted-foreground">
                <p>Analyzing your image...</p>
             </div>
          )}

          {result && (
            <Card className="bg-muted/50">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Discovery Result</CardTitle>
                        <VoiceAssistant textToRead={result} />
                    </div>
                </CardHeader>
                <CardContent>
                    <p>{result}</p>
                </CardContent>
            </Card>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
