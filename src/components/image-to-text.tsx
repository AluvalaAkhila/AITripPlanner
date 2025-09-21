
'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, Loader2, Wand2, ScanText, FileText, Languages } from 'lucide-react';
import { imageToTextAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useLangStore, languages } from '@/store/language';
import type { ImageToTextOutput } from '@/app/types';
import { VoiceAssistant } from './voice-assistant';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

export function ImageToText() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ImageToTextOutput | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string>('none');
  const { toast } = useToast();
  const { lang } = useLangStore();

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

  const handleProcessImage = async () => {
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
            const response = await imageToTextAction({ 
                imageDataUri: base64Image,
                targetLanguage: targetLanguage !== 'none' ? targetLanguage : undefined,
            });

            if (response.error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: response.error,
                });
            } else if (response.result) {
                setResult(response.result);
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
          <CardTitle className="text-2xl flex items-center gap-2"><ScanText /> Image-to-Text & Translation</CardTitle>
          <CardDescription>Upload a photo of a sign, menu, or document. Our AI will extract the text and can even translate it for you.</CardDescription>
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
                <div className="flex justify-center items-center gap-4">
                     <div className="flex items-center space-x-2">
                        <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select Language" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No Translation</SelectItem>
                                {languages.map(l => (
                                    <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={handleProcessImage} disabled={isLoading}>
                    {isLoading ? (
                        <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                        </>
                    ) : (
                        <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Extract Text
                        </>
                    )}
                    </Button>
                     <Button variant="outline" onClick={handleClear} disabled={isLoading}>Clear Image</Button>
                </div>
            </div>
          )}
          
          {isLoading && !result && (
             <div className="text-center text-muted-foreground">
                <p>Analyzing image and extracting text...</p>
             </div>
          )}

          {result && (
            <div className="grid md:grid-cols-2 gap-4">
                <Card className="bg-muted/50">
                    <CardHeader>
                        <div className='flex items-center justify-between'>
                            <CardTitle className='flex items-center gap-2'><FileText /> Extracted Text</CardTitle>
                            <VoiceAssistant textToRead={result.text} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap">{result.text}</p>
                    </CardContent>
                </Card>
                 {result.translatedText && (
                    <Card className="bg-muted/50">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className='flex items-center gap-2'><Languages /> Translated Text ({targetLanguage.toUpperCase()})</CardTitle>
                                <VoiceAssistant textToRead={result.translatedText} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap">{result.translatedText}</p>
                        </CardContent>
                    </Card>
                 )}
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
