'use client';

const airlineLogos = [
  { name: 'Emirates', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">Emirates</text></svg> },
  { name: 'Lufthansa', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">Lufthansa</text></svg> },
  { name: 'Qatar Airways', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">QATAR</text></svg> },
  { name: 'Singapore Airlines', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">SINGAPORE</text></svg> },
  { name: 'British Airways', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">BRITISH</text></svg> },
  { name: 'Delta', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">DELTA</text></svg> },
  { name: 'Air France', logo: <svg xmlns="http://www.w3.org/2000/svg" width="100" height="25" viewBox="0 0 200 50"><text x="10" y="35" fontFamily="Arial, sans-serif" fontSize="30" fill="currentColor">AIRFRANCE</text></svg> },
];

export function AirlineLogos() {
  const duplicatedLogos = [...airlineLogos, ...airlineLogos];

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 animate-in fade-in-50 duration-500">
      <div className="relative w-full overflow-hidden">
        <div className="flex animate-marquee hover:pause">
          {duplicatedLogos.map((airline, index) => (
            <div key={index} className="flex-shrink-0 w-48 h-16 flex items-center justify-center text-muted-foreground/70 grayscale hover:grayscale-0 transition-all duration-300">
              {airline.logo}
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent"></div>
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent"></div>
      </div>
    </div>
  );
}
