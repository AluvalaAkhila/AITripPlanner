
import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export type RecommendedHotel = {
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  imageHint: string;
};

export type PopularDestination = {
  id: string;
  name: string;
  country: string;
  visitorCount: string;
  imageUrl: string;
  imageHint: string;
  latitude: number;
  longitude: number;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;
export const RecommendedHotelsData: RecommendedHotel[] = data.recommendedHotels;
export const PopularDestinationsData: PopularDestination[] = data.popularDestinations;
