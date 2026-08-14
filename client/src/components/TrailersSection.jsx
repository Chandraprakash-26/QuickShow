import { useState } from 'react';
import { dummyTrailers } from '../assets/assets';
import ReactPlayer from 'react-player';
import { PlayCircle } from 'lucide-react';

const TrailersSection = () => {
  const [currentTrailer, setCurrentTrailer] = useState(dummyTrailers[0]);

  return (
    <section className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16'>
      <div className='mb-8'>
        <h2 className='text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight'>
          Official Trailers
        </h2>
        <p className='text-xs sm:text-sm text-slate-500 mt-1'>
          Watch the latest trailers and teasers of upcoming releases
        </p>
      </div>

      <div className='relative z-0 isolate flex justify-center'>
        <div className='w-full max-w-4xl aspect-video rounded-3xl overflow-hidden shadow-xl bg-slate-950 border border-slate-200'>
          <ReactPlayer 
            url={currentTrailer.videoUrl} 
            src={currentTrailer.videoUrl}
            controls={true} 
            width="100%" 
            height="100%"
          />
        </div>
      </div>

      <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 max-w-4xl mx-auto'>
        {dummyTrailers.map((trailer) => (
          <div 
            key={trailer.image} 
            className={`relative rounded-2xl overflow-hidden hover:-translate-y-1 duration-300 transition h-24 sm:h-32 cursor-pointer border-2 shadow-xs ${
              currentTrailer.videoUrl === trailer.videoUrl 
                ? 'border-indigo-600 ring-2 ring-indigo-200' 
                : 'border-slate-200 opacity-80 hover:opacity-100 hover:border-slate-300'
            }`} 
            onClick={() => setCurrentTrailer(trailer)}
          >
            <img src={trailer.image} alt="trailer" className='w-full h-full object-cover brightness-90'/>
            <div className='absolute inset-0 bg-slate-950/20 flex items-center justify-center'>
              <PlayCircle className="w-8 h-8 text-white drop-shadow-md"/>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrailersSection;
