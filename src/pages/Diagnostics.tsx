import { useEffect, useState } from 'react';
import { runSupabaseDiagnostics } from '@/lib/supabaseDiagnostics';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Diagnostics() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    setLoading(true);
    try {
      const diag = await runSupabaseDiagnostics();
      setResults(diag);
    } catch (err: any) {
      setResults({ error: err?.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        <Card className="bg-slate-800 border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-purple-400">Supabase Diagnostics</CardTitle>
            <CardDescription>Check if Supabase is working correctly</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={runDiagnostics} disabled={loading} className="bg-purple-600 hover:bg-purple-700">
              {loading ? 'Running...' : 'Run Diagnostics'}
            </Button>

            {results && (
              <div className="space-y-4">
                <div className="bg-slate-700 rounded p-4">
                  <h3 className="text-green-400 font-bold mb-2">Configuration:</h3>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap">
                    {JSON.stringify(results.config, null, 2)}
                  </pre>
                </div>

                <div className="space-y-2">
                  <h3 className="text-green-400 font-bold">Tests:</h3>
                  {results.tests?.map((test: any, idx: number) => (
                    <div key={idx} className="bg-slate-700 rounded p-3">
                      <div className={`font-bold ${test.status === 'PASS' ? 'text-green-400' : 'text-red-400'}`}>
                        {test.status}: {test.name}
                      </div>
                      <div className="text-slate-300 text-sm mt-1">{test.message}</div>
                    </div>
                  ))}
                </div>

                {results.error && (
                  <div className="bg-red-900/50 border border-red-500 rounded p-3">
                    <div className="text-red-400 font-bold">Error: {results.error}</div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
