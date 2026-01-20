import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Menu, X } from 'lucide-react';

export const Navigation = ({ onSelectTrack }: { onSelectTrack: (index: number) => void }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => setIsOpen(!isOpen);

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-black/20 backdrop-blur-md border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
                        <Globe className="h-8 w-8 text-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
                        <span className="font-bold text-xl text-white">Global Biz Talk</span>
                    </div>

                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-4">
                            <button onClick={() => window.location.reload()} className="px-3 py-2 rounded-md text-sm font-medium text-white hover:bg-white/10 transition">Home</button>
                            <button onClick={() => onSelectTrack(0)} className="px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition">Eng Survival</button>
                            <button onClick={() => onSelectTrack(1)} className="px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition">Eng Business</button>
                            <button onClick={() => onSelectTrack(2)} className="px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition">Jpn Survival</button>
                            <button onClick={() => onSelectTrack(3)} className="px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition">Jpn Business</button>
                        </div>
                    </div>

                    <div className="md:hidden">
                        <button onClick={toggleMenu} className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none">
                            {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="md:hidden bg-slate-900/95 backdrop-blur-xl border-b border-white/5"
                >
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <button onClick={() => { window.location.reload(); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white bg-white/10">Home</button>
                        <button onClick={() => { onSelectTrack(0); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-400 hover:text-white hover:bg-white/5">Eng Survival</button>
                        <button onClick={() => { onSelectTrack(1); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-400 hover:text-white hover:bg-white/5">Eng Business</button>
                        <button onClick={() => { onSelectTrack(2); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-400 hover:text-white hover:bg-white/5">Jpn Survival</button>
                        <button onClick={() => { onSelectTrack(3); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-400 hover:text-white hover:bg-white/5">Jpn Business</button>
                    </div>
                </motion.div>
            )}
        </nav>
    );
};
