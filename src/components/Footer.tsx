import React from 'react';
import { Compass, Heart, ShieldCheck, Globe, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-serif">Wander<span className="text-amber-500">Local</span></span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Connecting curious travelers with passionate local guides for authentic, off-the-beaten-path cultural experiences worldwide.
            </p>
            <div className="flex items-center gap-3 text-stone-400 text-xs">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Verified Guides</span>
              <span className="flex items-center gap-1"><Globe className="w-4 h-4 text-amber-500" /> 8 Global Cities</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Explore Destinations</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Paris, France</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Tokyo, Japan</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Barcelona, Spain</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Kyoto, Japan</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">New York & Rome</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Culture & Heritage</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Food & Izakayas</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Active Adventure</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Free Community Tours</li>
              <li className="hover:text-amber-400 transition-colors cursor-pointer">Nature & Gardens</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">For Local Guides</h4>
            <p className="text-sm text-stone-400 mb-4">
              Share your city’s stories, meet travelers from around the world, and earn on your own schedule.
            </p>
            <div className="bg-stone-800/80 rounded-xl p-4 border border-stone-700/60">
              <div className="flex items-center gap-2 text-amber-400 font-medium text-xs mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant Guide Onboarding</span>
              </div>
              <p className="text-xs text-stone-400">Create your first tour profile in under 2 minutes.</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} WanderLocal Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for global explorers and local storytellers.
          </p>
        </div>
      </div>
    </footer>
  );
};
