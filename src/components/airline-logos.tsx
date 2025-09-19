
'use client';

const airlineLogos = [
  { name: 'Emirates', logo: <svg viewBox="0 0 250 50" className="w-auto h-8"><path d="M24.4,30.3h-1.9v-2.7h1.9v2.7Z M33.6,30.3h-2.1l-2.6-7.8h-2.1v7.8h-1.9v-11h4.3l2.2,7l2.2-7h4.3v11h-1.9v-2.7h-2.4V30.3z M41.5,30.3h-1.9v-11h1.9v11Z M49.8,30.3h-1.9v-11h5.8v1.7h-3.9v2.5h3.6v1.7h-3.6v3.4h3.9v1.7Z M60.4,30.3h-1.9v-11h5.8v1.7h-3.9v2.5h3.6v1.7h-3.6v3.4h3.9v1.7Z M71.1,30.3h-2.1l-2.6-7.8h-2.1v7.8h-1.9v-11h4.3l2.2,7l2.2-7h4.3v11h-1.9v-2.7h-2.4V30.3z M82.1,20.9l-4.1,8.3h2.2l0.9-2h4.1l0.9,2h2.2l-4.1-8.3H82.1z M82.1,25.7l1.4-3.1l1.5,3.1H82.1z M93.9,30.3h-1.9v-11h5.8v1.7h-3.9v2.5h3.6v1.7h-3.6v3.4h3.9v1.7Z M105.1,25.3c0-2.8-1.8-4.5-4.4-4.5h-4.3v11h1.9v-4.1h2.5c2.6,0,4.3-1.7,4.3-4.4Zm-6.8-2.8h2.3c1.5,0,2.5,0.9,2.5,2.7s-1,2.7-2.5,2.7h-2.3V22.5z" fill="#D81921"></path><path d="M129.5,23.1h-4.3v-2.7h10.5v2.7h-4.3v8.2h-1.9V23.1z M145.4,26.4c0,2.5,1.9,4.2,4.4,4.2s4.4-1.7,4.4-4.2c0-2.5-1.9-4.2-4.4-4.2S145.4,23.9,145.4,26.4z M152.3,26.4c0,1.5-1.1,2.5-2.5,2.5s-2.5-1-2.5-2.5s1.1-2.5,2.5-2.5S152.3,24.9,152.3,26.4z M156.4,31.3V19.3h1.9v12H156.4z M167.9,26.4c0,2.5,1.9,4.2,4.4,4.2s4.4-1.7,4.4-4.2c0-2.5-1.9-4.2-4.4-4.2S167.9,23.9,167.9,26.4z M174.8,26.4c0,1.5-1.1,2.5-2.5,2.5s-2.5-1-2.5-2.5s1.1-2.5,2.5-2.5S174.8,24.9,174.8,26.4z M186.2,22.2c1.7,0,2.8,0.8,3,2.1h-5.2C184.2,23,185,22.2,186.2,22.2z M186.2,30.6c-2.7,0-4.6-1.8-4.6-4.5h7.1v-0.5c0-2.6-1.8-4.4-4.4-4.4c-2.7,0-4.6,1.9-4.6,4.5c0,2.6,1.9,4.5,4.6,4.5c1.9,0,3.3-0.9,4-2.2h-1.8C189,29.8,187.8,30.6,186.2,30.6z" fill="#D81921"></path></svg> },
  { name: 'Lufthansa', logo: <svg viewBox="0 0 150 40" className="w-auto h-8"><path d="M53.1,30.3v-11h1.9v9.3h6v1.7Z M68.5,30.3v-11h1.9v9.3h6v1.7Z M80.9,30.3v-11h7.4v1.7h-5.5v2.8h5.1v1.7h-5.1v3.1h5.8v1.7Z M91.3,30.3v-11h1.9v11Z M105.7,25.3c0-3.3-2.4-5-5.9-5s-5.9,1.7-5.9,5,2.4,5,5.9,5S105.7,28.6,105.7,25.3Zm-9.9,0c0-2.1,1.5-3.3,4-3.3s4,1.2,4,3.3-1.5,3.3-4,3.3S95.8,27.4,95.8,25.3Z M117.8,30.3h-2l-2.6-7.8h-2.1v7.8h-1.9v-11h4.3l2.2,7,2.2-7h4.3v11h-1.9v-2.7h-2.4V30.3Z M132.8,28.6h-4.3v-6.9h-1.9v-1.7h8.1v1.7h-1.9v6.9Z M139,30.3v-11h7.4v1.7h-5.5v2.8h5.1v1.7h-5.1v3.1h5.8v1.7Z" fill="#05164d"></path><path d="M26.37,17.1a5.1,5.1,0,0,0,3.5-1.42,5,5,0,0,0,1.6-3.86,5.1,5.1,0,0,0-1.6-3.87,5.08,5.08,0,0,0-7,0,5.1,5.1,0,0,0-1.6,3.87,5,5,0,0,0,1.6,3.86A5.1,5.1,0,0,0,26.37,17.1Zm0-2.71a3.53,3.53,0,0,1-2.49-1,3.42,3.42,0,0,1-1-2.42,3.42,3.42,0,0,1,1-2.42,3.53,3.53,0,0,1,5,0,3.42,3.42,0,0,1,1,2.42,3.42,3.42,0,0,1-1,2.42A3.53,3.53,0,0,1,26.37,14.39Z" fill="#ffb700"></path><path d="M13.27,33C7.6,33,3,28.4,3,22.73S7.6,12.46,13.27,12.46s10.27,4.67,10.27,10.27S19,33,13.27,33Z" transform="translate(13.27 13.27) scale(0.7) translate(-13.27 -13.27)" fill="#ffb700"></path></svg> },
  { name: 'Qatar Airways', logo: <svg viewBox="0 0 280 40" className="w-auto h-8"><text x="10" y="30" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="28" fill="#5c0632">QATAR</text><text x="145" y="30" fontFamily="Arial, sans-serif" fontSize="28" fill="#5c0632">AIRWAYS</text><path d="M245,15 a15,15 0 0,1 10,0 l-5,10 l-5,-10 M250,5 l15,15 a5,5 0 0,0 -10,0 l-5,-15" stroke="#5c0632" strokeWidth="2" fill="none"/></svg> },
  { name: 'Singapore Airlines', logo: <svg viewBox="0 0 200 50" className="w-auto h-8"><text x="10" y="30" fontFamily="Arial, sans-serif" fontSize="14" fill="#333">SINGAPORE</text><text x="10" y="45" fontFamily="Arial, sans-serif" fontSize="14" fill="#333">AIRLINES</text><path d="M120,25 a20,15 0 1,1 0,1 z" stroke="#f2b54d" strokeWidth="3" fill="#f2b54d"/><path d="M110,25 a20,15 0 1,0 0,1 z" stroke="#f2b54d" strokeWidth="3" fill="#f2b54d" /><path d="M130,25 q5,-15 15,0 q-10,15 -15,0" fill="#f2b54d" /><path d="M140,25 q5,15 15,0 q-10,-15 -15,0" fill="#f2b54d" /></svg> },
  { name: 'British Airways', logo: <svg viewBox="0 0 200 50" className="w-auto h-8"><text x="10" y="35" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="18" fill="#0f2e6a">BRITISH AIRWAYS</text><path d="M180,20 C190,15 190,35 180,30" stroke="#e01a32" strokeWidth="5" fill="none" /></svg> },
  { name: 'Delta', logo: <svg viewBox="0 0 150 40" className="w-auto h-8"><path d="M10,35 L40,5 70,35 Z" fill="#b10000"/><path d="M40,5 L70,35 100,5 Z" fill="#003964"/><text x="10" y="25" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="30" fill="#003964">DELTA</text></svg> },
  { name: 'Air France', logo: <svg viewBox="0 0 200 50" className="w-auto h-8"><text x="10" y="35" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="20" fill="#002157">AIRFRANCE</text><path d="M160,25 l30,0" stroke="#e20532" strokeWidth="5" /></svg> },
];

export function AirlineLogos() {
  const duplicatedLogos = [...airlineLogos, ...airlineLogos];

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 animate-in fade-in-50 duration-500">
      <div className="relative w-full overflow-hidden">
        <div className="flex animate-marquee hover:pause">
          {duplicatedLogos.map((airline, index) => (
            <div key={index} className="flex-shrink-0 w-48 h-16 flex items-center justify-center text-muted-foreground/70  hover:grayscale-0 transition-all duration-300">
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
