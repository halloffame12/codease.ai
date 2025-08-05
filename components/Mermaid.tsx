import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    mermaid?: any;
  }
}

interface MermaidProps {
  chart: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (window.mermaid && containerRef.current) {
        try {
            window.mermaid.initialize({
                startOnLoad: true,
                theme: 'dark',
                securityLevel: 'loose',
                flowchart: {
                    useMaxWidth: true,
                    htmlLabels: true,
                },
            });

            // Sanitize chart definition a bit
            const sanitizedChart = chart.replace(/</g, '&lt;').replace(/>/g, '&gt;');

            const id = `mermaid-chart-${Date.now()}`;
            window.mermaid.render(id, sanitizedChart, (svgCode: string) => {
                 if (containerRef.current) {
                    containerRef.current.innerHTML = svgCode;
                }
            }).catch((err: any) => {
                 console.error("Mermaid rendering error:", err);
                 setError("Could not render flowchart. The generated syntax might be invalid.");
            });

        } catch (e) {
            console.error("Mermaid initialization error:", e);
            setError("Failed to initialize the flowchart renderer.");
        }
    }
  }, [chart]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-slate-850 rounded-lg min-h-[300px]">
        {error ? (
            <div className="text-red-400 text-center">
                <p className="font-semibold">Flowchart Error</p>
                <p>{error}</p>
            </div>
        ): (
            <div ref={containerRef} className="w-full mermaid-container" />
        )}
    </div>
    );
};

export default Mermaid;
