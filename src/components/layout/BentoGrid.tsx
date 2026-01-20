import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface BentoGridProps {
    className?: string;
    children: React.ReactNode;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ className, children }) => {
    return (
        <div
            className={clsx(
                "grid grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto auto-rows-[18rem]",
                className
            )}
        >
            {children}
        </div>
    );
};

export const BentoGridItem: React.FC<{
    className?: string;
    title?: string | React.ReactNode;
    description?: string | React.ReactNode;
    header?: React.ReactNode;
    icon?: React.ReactNode;
}> = ({ className, title, description, header, icon }) => {
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className={clsx(
                "row-span-1 glass p-8 justify-between flex flex-col space-y-4 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]",
                className
            )}
        >
            {header}
            <div className="group-hover/bento:translate-x-2 transition duration-200">
                {icon}
                <div className="font-sans font-bold text-white mb-2 mt-2 text-lg">
                    {title}
                </div>
                <div className="font-sans font-normal text-slate-400 text-sm">
                    {description}
                </div>
            </div>
        </motion.div>
    );
};
