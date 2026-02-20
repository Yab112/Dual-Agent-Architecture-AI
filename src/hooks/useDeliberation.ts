import { useState, useEffect, useRef } from 'react';
import { initiateDeliberation, pollProcessingStatus } from '../services/api';
import type { DeliberationResponse } from '../types';

export type DeliberationState = 'idle' | 'processing' | 'success' | 'error';

export function useDeliberation() {
    const [state, setState] = useState<DeliberationState>('idle');
    const [result, setResult] = useState<DeliberationResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [executionId, setExecutionId] = useState<string | null>(null);
    const [elapsed, setElapsed] = useState(0);

    const pollIntervalRef = useRef<number | null>(null);
    const timerRef = useRef<number | null>(null);

    const startDeliberation = async (params: {
        question: string;
        context?: string;
        max_rounds: number;
        convergence_threshold: number;
        fast_mode: boolean;
    }) => {
        setState('processing');
        setError(null);
        setResult(null);
        setElapsed(0);

        try {
            const id = await initiateDeliberation(params);
            setExecutionId(id);

            // Start timer
            timerRef.current = window.setInterval(() => {
                setElapsed(prev => prev + 1);
            }, 1000);

            // Start polling
            pollIntervalRef.current = window.setInterval(async () => {
                const data = await pollProcessingStatus(id);

                if (data?.status?.toLowerCase() === 'completed' || data?.status?.toLowerCase() === 'done') {
                    setResult(data.result);
                    setState('success');
                    stopAll();
                } else if (data?.status?.toLowerCase() === 'error') {
                    setError('The deliberation engine encountered an error during background processing.');
                    setState('error');
                    stopAll();
                }
            }, 5000);

        } catch (e: any) {
            setError(e.message || 'Failed to initiate deliberation');
            setState('error');
            stopAll();
        }
    };

    const stopAll = () => {
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const reset = () => {
        stopAll();
        setState('idle');
        setResult(null);
        setError(null);
        setExecutionId(null);
        setElapsed(0);
    };

    useEffect(() => {
        return () => stopAll();
    }, []);

    return {
        state,
        result,
        error,
        executionId,
        elapsed,
        startDeliberation,
        reset
    };
}
