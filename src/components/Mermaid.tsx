import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
    startOnLoad: true,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, sans-serif',
    logLevel: 5, // Only critical errors
});

interface MermaidProps {
    chart: string;
    className?: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart, className }) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (ref.current && chart) {
            ref.current.removeAttribute('data-processed');
            mermaid.contentLoaded();

            // Force re-render of mermaid diagram
            const renderChart = async () => {
                try {
                    const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
                    const { svg } = await mermaid.render(id, chart);
                    if (ref.current) {
                        ref.current.innerHTML = svg;
                    }
                } catch (error) {
                    console.error('Mermaid rendering failed:', error);
                    // Aggressive cleanup: remove any error SVGs Mermaid injected into the body
                    const leakedError = document.getElementById('mermaid-error-svg');
                    if (leakedError) leakedError.remove();

                    if (ref.current) {
                        ref.current.innerHTML = '<div class="text-slate-600 text-[10px] text-center p-4 italic">Diagram structure too complex for visualizer.</div>';
                    }
                }
            };

            renderChart();
        }
    }, [chart]);

    return (
        <div
            ref={ref}
            className={className}
        />
    );
};

export default Mermaid;
