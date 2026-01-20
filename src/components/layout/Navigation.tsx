import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Menu, X } from 'lucide-react';

export const Navigation = ({ onSelectTrack }: { onSelectTrack: (index: number) => void }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => setIsOpen(!isOpen);

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
                        <Globe className="h-8 w-8 text-indigo-600" />
                        <span className="font-bold text-xl text-gray-900">Global Biz Talk</span>
                    </div>

                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-4">
                            <button onClick={() => window.location.reload()} className="px-3 py-2 rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100">Home</button>
                            <button onClick={() => onSelectTrack(0)} className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100">Eng Survival</button>
                            <button onClick={() => onSelectTrack(1)} className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100">Eng Business</button>
                            <button onClick={() => onSelectTrack(2)} className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100">Jpn Survival</button>
                            <button onClick={() => onSelectTrack(3)} className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100">Jpn Business</button>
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
                    className="md:hidden bg-white border-b border-gray-200"
                >
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <button onClick={() => { window.location.reload(); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-900 bg-gray-50">Home</button>
                        <button onClick={() => { onSelectTrack(0); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50">Eng Survival</button>
                        <button onClick={() => { onSelectTrack(1); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50">Eng Business</button>
                        <button onClick={() => { onSelectTrack(2); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50">Jpn Survival</button>
                        <button onClick={() => { onSelectTrack(3); toggleMenu(); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50">Jpn Business</button>
                    </div>
                </motion.div>
            )}
        </nav>
    );
};
