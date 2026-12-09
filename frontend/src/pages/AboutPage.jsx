import { Camera, Film, Award } from 'lucide-react';
import BlurImage from '../components/common/BlurImage';

const GEAR = [
  'Sony A7R V & Sony FX3 Cinema Line Bodies',
  'Sony G Master Prime Suite (24mm, 50mm f/1.2, 85mm f/1.4)',
  'DJI Mavic 3 Pro Cine (4K Apple ProRes Aerials)',
  'Profoto B10X Plus Editorial Studio Lighting',
];

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">
            About Swayam Cinematic
          </p>
          <h1 className="text-4xl sm:text-6xl leading-tight">
            Cinema-Grade Craft, Human Warmth.
          </h1>
          <p className="text-muted-light dark:text-muted-dark leading-relaxed">
            Swayam Cinematic is a boutique photography and cinematography studio dedicated to
            unhurried, story-first visuals. Whether documenting a three-day destination wedding or a
            commercial brand campaign, we focus on authentic emotion, architectural composition,
            and rich color science.
          </p>
        </div>
        <div className="aspect-[4/5] rounded-xs overflow-hidden">
          <BlurImage
            src="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=85"
            alt="Swayam Cinematic Studio"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-border-light dark:border-border-dark py-12">
        <div className="space-y-2">
          <Camera className="w-6 h-6 text-gold-500" />
          <h3 className="text-xl font-serif">Editorial Stills</h3>
          <p className="text-sm text-muted-light dark:text-muted-dark">
            Clean, magazine-inspired framing that ages gracefully for decades.
          </p>
        </div>
        <div className="space-y-2">
          <Film className="w-6 h-6 text-gold-500" />
          <h3 className="text-xl font-serif">4K Cinematography</h3>
          <p className="text-sm text-muted-light dark:text-muted-dark">
            Bespoke sound design, licensed scores, and color-graded wedding films.
          </p>
        </div>
        <div className="space-y-2">
          <Award className="w-6 h-6 text-gold-500" />
          <h3 className="text-xl font-serif">White-Glove Delivery</h3>
          <p className="text-sm text-muted-light dark:text-muted-dark">
            Private online proofing portals, archival cloud backups, and heirloom linen albums.
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-serif mb-6">Studio Equipment</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GEAR.map((item) => (
            <li
              key={item}
              className="p-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-sm rounded-xs"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}