// Paste your LoadingState code here
import { CheckCircle2 } from 'lucide-react';

interface LoadingStateProps {
    currentState: 'parsing' | 'extracting' | 'generating' | 'applying';
}

const steps = [
    { id: 'parsing', label: 'Parsing role requirements', icon: '📋' },
    { id: 'extracting', label: 'Extracting ATS keywords', icon: '🔍' },
    { id: 'generating', label: 'Generating resume content', icon: '✍️' },
    { id: 'applying', label: 'Applying ATS compliance rules', icon: '✓' },
];

export default function LoadingState({ currentState }: LoadingStateProps) {
    const currentIndex = steps.findIndex(s => s.id === currentState);

    return (
        <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-blue-50 flex items-center justify-center px-6">
            <div className="max-w-md w-full">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Generating Your Resume</h2>
                    <p className="text-gray-600">This usually takes about 2 minutes</p>
                </div>

                <div className="space-y-4 mb-12">
                    {steps.map((step, index) => {
                        const isActive = index === currentIndex;
                        const isComplete = index < currentIndex;

                        return (
                            <div
                                key={step.id}
                                className={`glass rounded-lg p-4 transition-all duration-300 ${isActive ? 'ring-2 ring-blue-400 shadow-lg' : ''
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${isComplete
                                            ? 'bg-green-100 text-green-700'
                                            : isActive
                                                ? 'bg-blue-100 text-blue-700 animate-pulse'
                                                : 'bg-gray-100 text-gray-500'
                                        }`}>
                                        {isComplete ? (
                                            <CheckCircle2 size={24} />
                                        ) : (
                                            step.icon
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-medium ${isActive ? 'text-gray-900' : 'text-gray-700'
                                            }`}>
                                            {step.label}
                                        </p>
                                        {isActive && (
                                            <div className="mt-2 flex gap-1">
                                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" />
                                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500 ease-out"
                        style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
