import { supabase } from '../lib/supabase';

const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL as string;

if (!WEBHOOK_URL) {
    console.error('⚠️  VITE_WEBHOOK_URL is not set. Please add it to your .env file.');
}

export async function initiateDeliberation(params: {
    question: string;
    context?: string;
    max_rounds: number;
    convergence_threshold: number;
    fast_mode: boolean;
}) {
    const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...params,
            chatInput: params.question // Backwards compatibility
        })
    });

    if (!response.ok) {
        throw new Error(`Webhook failed: ${response.statusText}`);
    }

    const data = await response.json();
    // Assume n8n returns { executionId: "..." }
    const executionId = Array.isArray(data) ? data[0].executionId : data.executionId;

    if (!executionId) {
        throw new Error('No executionId returned from webhook');
    }

    return executionId;
}

export async function pollProcessingStatus(executionId: string) {
    if (!supabase) {
        console.error('Supabase client not initialized');
        return null;
    }

    const { data, error } = await supabase
        .from('ai_processing_status')
        .select('status, result')
        .eq('execution_id', executionId)
        .maybeSingle();

    if (error) {
        console.error('Supabase polling error:', error);
        return null;
    }

    return data;
}

