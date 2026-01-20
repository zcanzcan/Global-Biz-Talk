import React from 'react';
import { getApiUsage } from '../../utils/costGuard';

interface CostWarningModalProps {
    onClose: () => void;
    onApprove?: () => void;
}

export const CostWarningModal: React.FC<CostWarningModalProps> = ({ onClose }) => {
    const { current, limit, percentage } = getApiUsage();

    const isFull = current >= limit;
    const isWarning = percentage >= 80;

    if (!isWarning && !isFull) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 space-y-6 animate-in fade-in zoom-in duration-300">
                <div className="text-center space-y-3">
                    <div className="text-4xl">
                        {isFull ? '🚫' : '⚠️'}
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">
                        {isFull ? 'API 사용 한도 초과' : 'API 사용량 경고'}
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        {isFull
                            ? `오늘의 무료 사용 한도(${limit}회)를 모두 사용했습니다. 내일 다시 초기화됩니다.`
                            : `현재 사용량이 ${percentage.toFixed(0)}%에 도달했습니다. (${current}/${limit})`}
                    </p>
                </div>

                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ${isFull ? 'bg-red-500' : 'bg-orange-500'}`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition shadow-lg"
                >
                    확인
                </button>
            </div>
        </div>
    );
};
