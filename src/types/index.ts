export interface PrincipleScore {
    winner: 'A' | 'B' | 'TIE';
    reasoning: string;
}

export interface PrincipleScorecard {
    incremental_value: PrincipleScore;
    maintenance_burden: PrincipleScore;
    modular_architecture: PrincipleScore;
    graceful_degradation: PrincipleScore;
    observable_operations: PrincipleScore;
    security_by_default: PrincipleScore;
    human_in_loop: PrincipleScore;
    prompt_engineering_first: PrincipleScore;
}

export interface TranscriptEntry {
    round: number;
    claude: {
        raw_text: string;
        parsed: any;
        tokens: { input: number; output: number };
        error: string | null;
    };
    openai: {
        raw_text: string;
        parsed: any;
        tokens: { input: number; output: number };
        error: string | null;
    };
    alignment: any;
    round_cost_usd: number;
}

export interface DeliberationResponse {
    recommendation: string;
    confidence: number;
    winning_advisor: string;
    arbiter_reasoning?: string;
    consensus_points?: string[];
    dissenting_points?: string[];
    key_risks?: string[];
    implementation_notes?: string;

    // New fields from n8n flow
    consensus?: string;
    top_risks?: string;
    implementation?: string;
    reasoning?: string;
    system_design?: string;
    sequence_flow?: string;

    principle_scorecard?: PrincipleScorecard | null;
    principle_tally?: { A: number; B: number; TIE: number } | null;
    anti_patterns_confirmed?: string[];
    diagrams?: {
        system_architecture: string;
        sequence_diagram: string;
    } | null;
    transcript?: TranscriptEntry[];
    cost_estimate?: {
        total_cost_usd: number;
        models_used?: any;
    };
    arbiter_available?: boolean;
    arbiter_error?: string;
    error?: string;
    status?: string | number;
    fast_mode?: boolean;
    metadata: {
        total_latency_ms: number;
        timestamp: string;
    };
}

export interface Message {
    id: string;
    type: 'user' | 'assistant';
    content: string;
    context?: string;
    data?: DeliberationResponse;
    status?: 'pending' | 'completed' | 'error';
    executionId?: string;
}
