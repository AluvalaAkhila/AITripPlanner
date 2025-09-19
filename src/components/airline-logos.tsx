
'use client';

const airlineLogos = [
  { name: 'Emirates', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><text x="100" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="24" fill="#D81921" textAnchor="middle">EMIRATES</text></svg> },
  { name: 'Lufthansa', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><circle cx="20" cy="20" r="14" fill="#ffb700" /><path d="M16 20 L24 20 M18 16 L22 24" stroke="#05164d" strokeWidth="2" /><text x="115" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="20" fill="#05164d" textAnchor="middle">Lufthansa</text></svg> },
  { name: 'Qatar Airways', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><text x="100" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="18" fill="#5c0632" textAnchor="middle">QATAR AIRWAYS</text></svg> },
  { name: 'Singapore Airlines', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><path d="M20,15 a15,15 0 0,1 10,0 l-5,10 l-5,-10" stroke="#f2b54d" strokeWidth="3" fill="none"/><text x="115" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="14" fill="#333" textAnchor="middle">SINGAPORE AIRLINES</text></svg> },
  { name: 'British Airways', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><path d="M20,15 C30,10 30,30 20,25" stroke="#e01a32" strokeWidth="4" fill="none" /><text x="120" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="16" fill="#0f2e6a" textAnchor="middle">BRITISH AIRWAYS</text></svg> },
  { name: 'Delta', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><path d="M10,30 L25,10 40,30 Z" fill="#b10000"/><text x="120" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="24" fill="#003964" textAnchor="middle">DELTA</text></svg> },
  { name: 'Air France', logo: <svg viewBox="0 0 200 40" className="w-auto h-8" preserveAspectRatio="xMidYMid meet"><path d="M140,20 l30,0" stroke="#e20532" strokeWidth="4" /><text x="70" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="20" fill="#002157" textAnchor="middle">AIRFRANCE</text></svg> },
];

export function AirlineLogos() {
  const duplicatedLogos = [...airlineLogos, ...airlineLogos];

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 animate-in fade-in-50 duration-500">
      <div className="relative w-full overflow-hidden">
        <div className="flex animate-marquee hover:pause">
          {duplicatedLogos.map((airline, index) => (
            <div key={index} className="flex-shrink-0 w-48 h-16 flex items-center justify-center text-muted-foreground/70  hover:grayscale-0 transition-all duration-300 px-4">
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
