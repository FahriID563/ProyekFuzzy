import React, { useState, useEffect } from 'react';
import { TracingBeam } from '@/components/ui/tracing-beam';
import { BorderBeam } from '@/components/ui/border-beam';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldAlert, Activity, MessageSquare, SlidersHorizontal, Settings, FileText, CheckCircle2, Siren, AlertTriangle, VolumeX, ArrowRight, ArrowLeft, BrainCircuit, Target, Shield, Fingerprint } from 'lucide-react';
import { infer, inputVariables, outputVariable } from '@/lib/fuzzy';
import { calculateIntensity } from '@/lib/preprocessing';
import { parseGameState } from '@/lib/gamestate';
import { dispatch } from '@/lib/action';
import { addLog, getLogs } from '@/lib/logger';
import { cn } from '@/lib/utils';

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'safe': return <CheckCircle2 className="w-5 h-5" />;
    case 'warning': return <AlertTriangle className="w-5 h-5" />;
    case 'muted': return <VolumeX className="w-5 h-5" />;
    case 'flagged': return <Siren className="w-5 h-5" />;
    default: return <Activity className="w-5 h-5" />;
  }
};

export default function App() {
  const [view, setView] = useState<'home' | 'app'>('home');
  const [activeTab, setActiveTab] = useState('manual');
  
  // Manual State
  const [kata, setKata] = useState(5);
  const [freq, setFreq] = useState(5);
  const [ctx, setCtx] = useState(5);

  // Chat State
  const [chatText, setChatText] = useState('');
  const [roundNumber, setRoundNumber] = useState(8);
  const [msgCount, setMsgCount] = useState(3);
  const [isEco, setIsEco] = useState(false);
  const [history, setHistory] = useState<('win'|'loss'|'none')[]>(['none','none','none','none','none']);

  // Results State
  const [result, setResult] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    runManualAnalysis();
    setLogs(getLogs());
  }, []);

  const runManualAnalysis = () => {
    const inputs = {
      kata_intensity: kata,
      message_frequency: freq,
      round_context: ctx
    };
    const fuzzyRes = infer(inputs);
    const action = dispatch(fuzzyRes.crispOutput);
    
    setResult({ ...fuzzyRes, action });
    
    if (view === 'app') {
      addLog({
        mode: 'manual',
        inputs,
        crispOutput: fuzzyRes.crispOutput,
        action: { level: action.level, status: action.status }
      });
      setLogs(getLogs());
    }
  };

  const runChatAnalysis = () => {
    if (!chatText.trim()) return;

    const preResult = calculateIntensity(chatText);
    const gs = {
      round_number: roundNumber,
      player_message_count: msgCount,
      round_result_history: history.filter(h => h !== 'none') as ('win'|'loss')[],
      is_eco_round: isEco
    };
    const gsResult = parseGameState(gs);

    const inputs = {
      kata_intensity: preResult.intensity,
      message_frequency: gsResult.messageFrequency,
      round_context: gsResult.roundContext
    };

    const fuzzyRes = infer(inputs);
    const action = dispatch(fuzzyRes.crispOutput);

    setResult({ ...fuzzyRes, action, preprocessing: preResult, gameState: gs, gameStateParsed: gsResult });
    
    addLog({
      mode: 'chat',
      chatText,
      inputs,
      crispOutput: fuzzyRes.crispOutput,
      action: { level: action.level, status: action.status }
    });
    setLogs(getLogs());
  };

  const toggleHistory = (index: number) => {
    const newHistory = [...history];
    const current = newHistory[index];
    if (current === 'none') newHistory[index] = 'win';
    else if (current === 'win') newHistory[index] = 'loss';
    else newHistory[index] = 'none';
    setHistory(newHistory);
  };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-red-500/30 overflow-x-hidden">
        {/* Navbar */}
        <nav className="fixed top-0 w-full z-50 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight">Toxi<span className="text-red-500">meter</span></span>
            </div>
            <Button onClick={() => setView('app')} className="bg-red-600 hover:bg-red-700 text-white rounded-full px-6">
              Buka Sistem <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6">
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-900/30 via-zinc-950 to-zinc-950"></div>
          <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center">
            <div className="space-y-8 flex flex-col items-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-sm text-red-400 font-medium">
                <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                Sistem Moderasi Berbasis Kecerdasan Buatan
              </div>
              <TypewriterEffectSmooth words={[
                { text: "Deteksi", className: "text-white text-4xl md:text-5xl lg:text-6xl" },
                { text: "Toksisitas", className: "text-white text-4xl md:text-5xl lg:text-6xl" },
                { text: "Chat", className: "text-white text-4xl md:text-5xl lg:text-6xl" },
                { text: "di", className: "text-white text-4xl md:text-5xl lg:text-6xl" },
                { text: "Valorant", className: "text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 text-4xl md:text-5xl lg:text-6xl" },
              ]} className="m-0 py-2 justify-center flex-wrap" />
              <p className="text-lg text-zinc-400 max-w-2xl leading-relaxed">
                Toximeter mendeteksi perilaku toksik di Valorant secara cerdas menggunakan logika Fuzzy Mamdani. 
                Tidak sekadar filter kata kasar, sistem ini menganalisis <strong className="text-zinc-200">Konteks Ronde</strong> dan <strong className="text-zinc-200">Frekuensi Pesan</strong> untuk keadilan hukuman maksimal.
              </p>
              <div className="flex gap-4">
                <Button onClick={() => setView('app')} size="lg" className="bg-red-600 hover:bg-red-700 text-white text-lg h-14 px-8 rounded-full shadow-[0_0_40px_-10px_rgba(220,38,38,0.5)]">
                  Mulai Analisis
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="py-24 bg-zinc-900/20 relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900/40 via-zinc-950 to-zinc-950" />
          <div className="relative z-10 max-w-7xl mx-auto px-6">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl lg:text-5xl font-bold">Cara Kerja <span className="text-red-500">Mamdani</span></h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">Kami menggabungkan 3 variabel dinamis dengan 9 aturan (rules) inferensi untuk menghasilkan skor toksisitas (0-100) yang di-defuzzifikasi menggunakan metode Centroid.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: <MessageSquare className="w-8 h-8 text-orange-400" />, title: 'Intensitas Kata', desc: 'Sistem menormalisasi teks dan menghitung bobot kata kasar menggunakan kamus lokal & global.' },
                { icon: <Activity className="w-8 h-8 text-red-500" />, title: 'Frekuensi Pesan', desc: 'Mendeteksi spam pesan dalam satu ronde untuk menentukan apakah perilaku tersebut mengganggu pemain lain.' },
                { icon: <Target className="w-8 h-8 text-yellow-500" />, title: 'Konteks Ronde', desc: 'Menganalisis in-game state seperti rentetan kekalahan atau "Eco Round" untuk toleransi emosional pemain.' }
              ].map((ft, idx) => (
                <Card key={idx} className="bg-zinc-900/50 border-zinc-800 hover:border-red-500/30 transition-colors group">
                  <CardContent className="p-8 space-y-4">
                    <div className="w-14 h-14 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {ft.icon}
                    </div>
                    <h3 className="text-xl font-bold">{ft.title}</h3>
                    <p className="text-zinc-400 leading-relaxed">{ft.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 selection:bg-red-500/30">
      <nav className="border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
           <button onClick={() => setView('home')} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-6 h-6 rounded bg-red-600 flex items-center justify-center">
                <ShieldAlert className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight">Toxi<span className="text-red-500">meter</span></span>
            </button>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-xs font-mono text-zinc-500">System <span className="text-green-500 animate-pulse">Online</span></div>
              <Button onClick={() => setView('home')} variant="outline" size="sm" className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800">
                <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Home
              </Button>
            </div>
        </div>
      </nav>

      <TracingBeam className="px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL - INPUTS */}
          <div className="lg:col-span-5 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-zinc-900 border border-zinc-800 p-1">
                <TabsTrigger value="manual" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100">
                  <SlidersHorizontal className="w-4 h-4 mr-2" /> Manual
                </TabsTrigger>
                <TabsTrigger value="chat" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100">
                  <MessageSquare className="w-4 h-4 mr-2" /> Chat Analisis
                </TabsTrigger>
              </TabsList>

              <div className="mt-6 relative">
                <div className="absolute -inset-1 bg-gradient-to-b from-zinc-800/50 to-zinc-900/50 rounded-xl blur-sm" />
                <Card className="relative bg-zinc-950/50 border-zinc-800 backdrop-blur-xl">
                  <BorderBeam duration={12} size={150} borderWidth={1.5} colorFrom="#ef4444" colorTo="#f97316" />
                  
                  <TabsContent value="manual" className="m-0">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Settings className="w-5 h-5 text-red-500" /> Variabel Input
                      </CardTitle>
                      <CardDescription>Atur nilai input fuzzy secara manual</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Label>Intensitas Kata</Label>
                          <span className="text-red-400 font-mono">{kata.toFixed(1)}</span>
                        </div>
                        <input type="range" min="0" max="10" step="0.1" value={kata} onChange={e => { setKata(parseFloat(e.target.value)); setTimeout(runManualAnalysis, 50); }} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500" />
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Label>Frekuensi Pesan</Label>
                          <span className="text-orange-400 font-mono">{freq.toFixed(1)}</span>
                        </div>
                        <input type="range" min="0" max="10" step="0.1" value={freq} onChange={e => { setFreq(parseFloat(e.target.value)); setTimeout(runManualAnalysis, 50); }} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Label>Konteks Ronde</Label>
                          <span className="text-yellow-400 font-mono">{ctx.toFixed(1)}</span>
                        </div>
                        <input type="range" min="0" max="10" step="0.1" value={ctx} onChange={e => { setCtx(parseFloat(e.target.value)); setTimeout(runManualAnalysis, 50); }} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
                      </div>

                      <div className="pt-4 grid grid-cols-2 gap-2">
                         <Button variant="outline" size="sm" className="border-zinc-800 hover:bg-zinc-800" onClick={() => {setKata(1); setFreq(1); setCtx(1); setTimeout(runManualAnalysis, 50);}}>
                            <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> Skenario Aman
                         </Button>
                         <Button variant="outline" size="sm" className="border-zinc-800 hover:bg-zinc-800" onClick={() => {setKata(9); setFreq(9); setCtx(9); setTimeout(runManualAnalysis, 50);}}>
                            <Siren className="w-4 h-4 mr-2 text-red-500" /> Skenario Mute+Flag
                         </Button>
                      </div>
                    </CardContent>
                  </TabsContent>

                  <TabsContent value="chat" className="m-0">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-red-500" /> Chat Simulator
                      </CardTitle>
                      <CardDescription>Simulasi pesan pemain di in-game</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-2">
                        <Label>Pesan Chat</Label>
                        <Input 
                          placeholder="Ketik pesan..." 
                          value={chatText} 
                          onChange={e => setChatText(e.target.value)} 
                          className="bg-zinc-900 border-zinc-800 focus-visible:ring-red-500"
                          onKeyDown={e => e.key === 'Enter' && runChatAnalysis()}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Ronde Ke-</Label>
                          <Input type="number" min="1" max="25" value={roundNumber} onChange={e => setRoundNumber(parseInt(e.target.value)||1)} className="bg-zinc-900 border-zinc-800" />
                        </div>
                        <div className="space-y-2">
                          <Label>Total Pesan Ronde Ini</Label>
                          <Input type="number" min="0" value={msgCount} onChange={e => setMsgCount(parseInt(e.target.value)||0)} className="bg-zinc-900 border-zinc-800" />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label>History 5 Ronde Terakhir</Label>
                        <div className="flex gap-2">
                          {history.map((h, i) => (
                            <button 
                              key={i} 
                              onClick={() => toggleHistory(i)}
                              className={cn(
                                "flex-1 h-10 rounded border font-bold transition-colors",
                                h === 'win' ? "bg-green-500/20 border-green-500/50 text-green-500" :
                                h === 'loss' ? "bg-red-500/20 border-red-500/50 text-red-500" :
                                "bg-zinc-900 border-zinc-800 text-zinc-600 hover:bg-zinc-800"
                              )}
                            >
                              {h === 'win' ? 'W' : h === 'loss' ? 'L' : '-'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="checkbox" id="eco" checked={isEco} onChange={e => setIsEco(e.target.checked)} className="rounded bg-zinc-900 border-zinc-800 text-red-500 focus:ring-red-500 w-4 h-4" />
                        <Label htmlFor="eco" className="cursor-pointer">Eco Round / Low Buy</Label>
                      </div>

                      <Button onClick={runChatAnalysis} className="w-full bg-red-600 hover:bg-red-700 text-white">
                        ⚡ Analisis Sekarang
                      </Button>
                    </CardContent>
                  </TabsContent>
                </Card>
              </div>
            </Tabs>
          </div>

          {/* RIGHT PANEL - RESULTS */}
          <div className="lg:col-span-7 space-y-6">
            
            {result && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* GAUGE CARD */}
                <Card className="bg-zinc-900/50 border-zinc-800 overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl" />
                  <CardContent className="p-6 flex flex-col items-center justify-center h-full">
                    <div className="relative w-40 h-40 mb-4 flex items-center justify-center">
                      <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="12" className="text-zinc-800" strokeDasharray="565.5" strokeDashoffset="141.375" />
                        <circle 
                          cx="100" cy="100" r="90" fill="none" 
                          stroke={result.action.color} strokeWidth="12" 
                          strokeDasharray="565.5" 
                          strokeDashoffset={565.5 - ((result.crispOutput / 100) * 0.75 * 565.5)} 
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center mt-4">
                        <span className="text-4xl font-bold font-mono" style={{color: result.action.color}}>
                          {result.crispOutput.toFixed(1)}
                        </span>
                        <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mt-1">Score</span>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-2 z-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold" style={{ backgroundColor: `${result.action.color}20`, color: result.action.color }}>
                        {getStatusIcon(result.action.status)} {result.action.level}
                      </div>
                      <p className="text-sm text-zinc-400">{result.action.message}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* FUZZIFICATION SUMMARY */}
                <Card className="bg-zinc-900/50 border-zinc-800">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Fuzzifikasi
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { key: 'kata_intensity', label: 'Kata' },
                      { key: 'message_frequency', label: 'Frekuensi' },
                      { key: 'round_context', label: 'Konteks' }
                    ].map(v => (
                      <div key={v.key} className="space-y-1.5">
                        <div className="flex justify-between text-xs text-zinc-400">
                          <span>{v.label} <span className="font-mono text-zinc-300">({result.inputs[v.key].toFixed(1)})</span></span>
                        </div>
                        <div className="flex gap-1 h-3 rounded-sm overflow-hidden bg-zinc-800">
                          {Object.entries(result.fuzzified[v.key]).map(([setName, val]) => (
                            val > 0 && (
                              <div 
                                key={setName} 
                                style={{ 
                                  width: `${val * 100}%`, 
                                  backgroundColor: inputVariables[v.key].setColors[setName] 
                                }}
                                className="h-full"
                                title={`${setName}: ${val.toFixed(2)}`}
                              />
                            )
                          ))}
                        </div>
                        <div className="flex justify-between text-[10px] text-zinc-500">
                           {Object.entries(result.fuzzified[v.key])
                             .filter(([_, val]) => (val as number) > 0)
                             .map(([setName, val]) => (
                               <span key={setName} style={{color: inputVariables[v.key].setColors[setName]}}>
                                 {setName} {(val as number).toFixed(2)}
                               </span>
                             ))
                           }
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

              </div>
            )}

            {/* CHARTS CARD */}
            <Card className="bg-zinc-900/50 border-zinc-800 overflow-hidden">
              <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/50">
                <CardTitle className="text-sm uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Evaluasi Aturan (Inference)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-[300px] overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-zinc-500 uppercase bg-zinc-900/80 sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium">Rule</th>
                      <th className="px-4 py-3 font-medium">Output Set</th>
                      <th className="px-4 py-3 font-medium text-right">Firing Strength</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {result?.evaluatedRules.map((r: any) => (
                      <tr key={r.ruleId} className={r.firingStrength > 0 ? 'bg-red-500/5 text-zinc-200' : 'text-zinc-600'}>
                        <td className="px-4 py-3 font-mono text-xs">
                          IF <span className="text-zinc-400">{r.conditions.kata_intensity}</span> AND <span className="text-zinc-400">{r.conditions.message_frequency}</span> AND <span className="text-zinc-400">{r.conditions.round_context}</span>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold" style={{color: r.firingStrength > 0 ? outputVariable.setColors[r.outputSet] : ''}}>
                          THEN {r.outputSet}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                              <div className="h-full bg-green-500" style={{width: `${r.firingStrength * 100}%`}}></div>
                            </div>
                            <span className="font-mono text-xs min-w-[32px]">{r.firingStrength.toFixed(2)}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* PREPROCESSING DATA (Chat Mode Only) */}
            {activeTab === 'chat' && result?.preprocessing && (
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-wider text-zinc-500">Preprocessing Data</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <span className="text-zinc-500 text-xs">Normalisasi Teks</span>
                    <p className="font-mono text-zinc-300 bg-zinc-950 p-2 rounded border border-zinc-800">
                      {result.preprocessing.normalizedText || '-'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-zinc-500 text-xs">Kata Kasar Terdeteksi</span>
                    <div className="flex flex-wrap gap-1 bg-zinc-950 p-2 rounded border border-zinc-800 min-h-[38px]">
                      {result.preprocessing.matchedWords.length > 0 ? result.preprocessing.matchedWords.map((m: any, i: number) => (
                        <span key={i} className="px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                          {m.word} <span className="opacity-50">({m.weight})</span>
                        </span>
                      )) : <span className="text-zinc-600 text-xs italic">Tidak ada</span>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
          </div>
        </div>
      </TracingBeam>
    </div>
  );
}
