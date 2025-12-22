
import React, { useState, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ShiftType, ShiftData } from './types';
import { INSS_TABLE_2025, IRPF_TABLE_2025, RATE_PER_CLASS, VALE_PER_CLASS } from './constants';
import { calculatePayroll, formatCurrency } from './services/payrollService';
import TaxTable from './components/TaxTable';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { 
  Calculator, 
  TrendingUp, 
  FileText, 
  BrainCircuit, 
  DollarSign, 
  Clock, 
  Calendar,
  AlertCircle,
  Timer
} from 'lucide-react';

const App: React.FC = () => {
  const [shifts, setShifts] = useState<ShiftData[]>([
    { type: ShiftType.MORNING, classes: 8, proventos: 0, vale: 0 },
    { type: ShiftType.AFTERNOON, classes: 8, proventos: 0, vale: 0 },
    { type: ShiftType.NIGHT, classes: 0, proventos: 0, vale: 0 },
    { type: ShiftType.EXTRA, classes: 0, proventos: 0, vale: 0 },
  ]);

  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const result = useMemo(() => calculatePayroll(shifts), [shifts]);

  const handleClassesChange = (type: ShiftType, value: string) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    setShifts(prev => prev.map(s => 
      s.type === type ? { ...s, classes: numValue } : s
    ));
  };

  const totalClasses = shifts.reduce((acc, s) => acc + s.classes, 0);
  
  // Cálculo da Carga Horária Total conforme fórmula: (Aulas / 4) + Aulas
  const totalCargaHoraria = (totalClasses / 4) + totalClasses;

  const chartData = [
    { name: 'Proventos', value: result.proventosTotal, color: '#3b82f6' },
    { name: 'V.A.', value: result.valeTotal, color: '#10b981' },
    { name: 'INSS', value: -result.inss, color: '#f43f5e' },
    { name: 'IRPF', value: -result.irpf, color: '#f59e0b' },
  ];

  const pieData = [
    { name: 'Líquido', value: result.netPayment, color: '#10b981' },
    { name: 'Descontos', value: result.totalDescontos, color: '#f43f5e' },
  ];

  const getAiInsight = async () => {
    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analise este holerite de professor ACT 2025:
      Proventos Totais: ${formatCurrency(result.proventosTotal)}
      Vale Alimentação: ${formatCurrency(result.valeTotal)}
      Desconto INSS: ${formatCurrency(result.inss)}
      Desconto IRPF: ${formatCurrency(result.irpf)}
      Total de Aulas: ${totalClasses}
      Carga Horária Total (com HA): ${totalCargaHoraria}h
      Pagamento Líquido Final: ${formatCurrency(result.netPayment)}
      
      Forneça 3 pontos curtos em português sobre a situação financeira do professor, possíveis otimizações ou curiosidades sobre os impostos de 2025. Seja encorajador.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setAiInsight(response.text);
    } catch (error) {
      console.error(error);
      setAiInsight("Não foi possível gerar análise no momento.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen pb-12 bg-[#f8fafc]">
      {/* Header */}
      <header className="bg-[#0f172a] text-white py-8 px-6 mb-8 shadow-xl border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg">
              <Calculator className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Calculadora ACT 2025</h1>
              <p className="text-slate-400 text-sm flex items-center gap-2 mt-1 font-medium">
                <Calendar className="w-4 h-4" /> Ciclo de Pagamento Dezembro/2025
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
             <div className="bg-[#1e293b]/50 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-md min-w-[240px]">
                <p className="text-[10px] text-slate-400 uppercase font-black mb-1 tracking-[0.2em]">PAGAMENTO LÍQUIDO</p>
                <p className="text-4xl font-black text-[#10b981] leading-none tracking-tight">
                  {formatCurrency(result.netPayment)}
                </p>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Inputs & Main Table */}
        <div className="lg:col-span-8 space-y-8">
          
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-500" /> Registro de Aulas
              </h2>
              <span className="text-[11px] font-bold px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full border border-blue-100 uppercase tracking-wide">
                Valor Hora-Aula: {formatCurrency(RATE_PER_CLASS)}
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#fcfdfe] text-slate-500 font-bold uppercase text-[10px] tracking-widest border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 text-left text-black">TURNO</th>
                    <th className="px-8 py-5 text-center text-black">QTDE AULAS DADAS</th>
                    <th className="px-8 py-5 text-right text-black">PROVENTOS</th>
                    <th className="px-8 py-5 text-right text-black">V. ALIMENTAÇÃO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {shifts.map((shift) => (
                    <tr key={shift.type} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-6 font-semibold text-black">{shift.type}</td>
                      <td className="px-8 py-6 text-center">
                        <input 
                          type="number" 
                          value={shift.classes || ''}
                          onChange={(e) => handleClassesChange(shift.type, e.target.value)}
                          className="w-20 px-3 py-2 bg-[#334155] border-none rounded-lg text-center font-bold text-white focus:ring-4 focus:ring-blue-500/20 outline-none transition-all shadow-inner appearance-none"
                          placeholder="0"
                        />
                      </td>
                      <td className="px-8 py-6 text-right font-medium text-black">
                        {formatCurrency(shift.classes * RATE_PER_CLASS)}
                      </td>
                      <td className="px-8 py-6 text-right font-medium text-black">
                        {formatCurrency(shift.classes * VALE_PER_CLASS)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#fcfdfe] font-black border-t border-slate-200">
                  <tr>
                    <td className="px-8 py-6 text-black uppercase tracking-widest text-[11px]">TOTAL</td>
                    <td className="px-8 py-6 text-center text-blue-600 text-xl">{totalClasses}</td>
                    <td className="px-8 py-6 text-right text-black text-lg">{formatCurrency(result.proventosTotal)}</td>
                    <td className="px-8 py-6 text-right text-black text-lg">{formatCurrency(result.valeTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="p-6 bg-amber-50/30 border-t border-amber-100/50">
              <p className="text-[11px] text-amber-700/80 flex items-start gap-3 leading-relaxed italic">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  Nota: Conforme regramento ACT 2025, insira apenas a quantidade de aulas dadas. O cálculo de aula-hora atividade (HA) de 25% já está incorporado no multiplicador de proventos ({formatCurrency(RATE_PER_CLASS)}/aula).
                </span>
              </p>
            </div>
          </section>

          {/* Visual Breakdown */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                <TrendingUp className="w-4 h-4 text-emerald-500" /> Comparativo Financeiro
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} width={80} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      formatter={(value: number) => formatCurrency(Math.abs(value))}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                <DollarSign className="w-4 h-4 text-amber-500" /> Distribuição do Rendimento
              </h3>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">
                {pieData.map(item => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: item.color}} />
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Tax Tables & AI */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* AI Insights Card */}
          <section className="bg-gradient-to-br from-[#4338ca] to-[#3b82f6] p-7 rounded-xl border border-white/10 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 text-white/10 transition-all transform duration-700">
              <BrainCircuit className="w-20 h-20" />
            </div>
            
            <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-3 relative z-10">
              Insights IA Gemini
            </h3>
            
            {aiInsight ? (
              <div className="text-sm text-blue-50 leading-relaxed whitespace-pre-line space-y-4 relative z-10">
                {aiInsight}
                <button 
                  onClick={() => setAiInsight(null)}
                  className="mt-4 text-white/70 font-bold hover:text-white block text-xs underline decoration-white/30 underline-offset-4"
                >
                  Limpar análise
                </button>
              </div>
            ) : (
              <div className="space-y-6 relative z-10">
                <p className="text-sm text-blue-100/90 leading-snug font-medium">
                  Clique abaixo para uma análise profunda dos seus impostos e rendimentos baseada nas regras vigentes de 2025.
                </p>
                <div className="p-1 bg-white/20 rounded-2xl backdrop-blur-sm shadow-inner">
                  <button 
                    onClick={getAiInsight}
                    disabled={loadingAi}
                    className="w-full bg-white text-[#4338ca] py-4 px-4 rounded-xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-50 disabled:opacity-50 transition-all shadow-xl"
                  >
                    {loadingAi ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#4338ca]/20 border-t-[#4338ca] rounded-full animate-spin" />
                        Analizando...
                      </>
                    ) : (
                      <>
                        <BrainCircuit className="w-4 h-4" />
                        Analisar Holerite
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>

          <TaxTable 
            title="Tabela INSS 2025" 
            data={INSS_TABLE_2025} 
            highlightAmount={result.proventosTotal + result.valeTotal}
            highlightColor="bg-rose-50"
          />

          <TaxTable 
            title="Tabela IRPF 2025" 
            data={IRPF_TABLE_2025} 
            highlightAmount={result.baseCalculoIR}
            highlightColor="bg-amber-50"
          />

          {/* Detailed Summary Card */}
          <section className="bg-[#0f172a] text-slate-300 p-8 rounded-xl shadow-2xl border border-slate-800">
             <h3 className="text-white font-bold flex items-center gap-3 mb-8 border-b border-slate-800 pb-5 uppercase tracking-widest text-[11px]">
               <FileText className="w-5 h-5 text-blue-400" /> Resumo Financeiro
             </h3>
             <div className="space-y-5 text-[13px]">
               <div className="flex justify-between items-center">
                 <span className="text-slate-500 font-medium">Proventos Brutos</span>
                 <span className="text-white font-bold text-base">{formatCurrency(result.proventosTotal)}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-slate-500 font-medium">Vale Alimentação</span>
                 <span className="text-[#10b981] font-bold text-base">{formatCurrency(result.valeTotal)}</span>
               </div>
               <div className="flex justify-between items-center text-rose-400/90">
                 <span className="font-medium">Dedução INSS</span>
                 <span className="font-black text-base">-{formatCurrency(result.inss)}</span>
               </div>
               <div className="flex justify-between items-center text-rose-400/90">
                 <span className="font-medium">Dedução IRPF</span>
                 <span className="font-black text-base">-{formatCurrency(result.irpf)}</span>
               </div>

               {/* Seção de Carga Horária solicitada */}
               <div className="pt-6 mt-4 border-t border-slate-800 space-y-4">
                 <h4 className="text-[10px] uppercase text-slate-500 font-black tracking-widest flex items-center gap-2">
                   <Timer className="w-3 h-3" /> Detalhes de Carga Horária
                 </h4>
                 <div className="flex justify-between items-center">
                   <span className="text-slate-500 font-medium">Qtde de Aulas Dadas</span>
                   <span className="text-white font-bold">{totalClasses}h</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-slate-500 font-medium">Total da Carga Horária (+HA)</span>
                   <span className="text-blue-400 font-black text-base">{totalCargaHoraria.toFixed(1)}h</span>
                 </div>
               </div>

               <div className="pt-8 mt-4 border-t border-slate-800 flex flex-col gap-6">
                 <div>
                   <p className="text-[10px] uppercase text-slate-500 font-black mb-2 tracking-[0.2em]">PAGAMENTO FINAL</p>
                   <p className="text-4xl font-black text-white tracking-tighter">{formatCurrency(result.netPayment)}</p>
                 </div>
                 <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] uppercase text-slate-500 font-black mb-1 tracking-widest text-slate-400">DESCONTOS TOTAIS</p>
                      <p className="text-xl font-bold text-rose-500">{formatCurrency(result.totalDescontos)}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] uppercase text-slate-500 font-black mb-1 tracking-widest text-slate-400">ALIQUOTA EFETIVA</p>
                       <p className="text-lg font-bold text-white">
                         {result.proventosTotal > 0 ? ((result.totalDescontos / result.proventosTotal) * 100).toFixed(1) : '0'}%
                       </p>
                    </div>
                 </div>
               </div>
             </div>
          </section>

        </div>
      </main>

      <footer className="max-w-6xl mx-auto px-6 mt-16 pt-10 border-t border-slate-200 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Calculadora ACT Profissional v2.0</p>
        <p className="text-xs text-slate-400/70 max-w-2xl mx-auto leading-relaxed">
          Este sistema foi desenvolvido para prover estimativas precisas baseadas na legislação tributária de 2025. 
          Sempre confira os valores com seu setor de RH ou órgão competente.
        </p>
      </footer>
    </div>
  );
};

export default App;
