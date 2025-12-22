
import React from 'react';
import { TaxBracket } from '../types';
import { formatCurrency } from '../services/payrollService';

interface TaxTableProps {
  title: string;
  data: TaxBracket[];
  highlightAmount?: number;
  highlightColor?: string;
}

const TaxTable: React.FC<TaxTableProps> = ({ title, data, highlightAmount = 0, highlightColor = 'bg-blue-50' }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-[#0f172a] px-4 py-3">
        <h3 className="text-white font-bold text-[11px] text-center uppercase tracking-[0.2em]">{title}</h3>
      </div>
      <div className="p-1">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-4 py-3 text-black font-black uppercase tracking-wider text-[10px]">FAIXA SALARIAL</th>
              <th className="px-4 py-3 text-black font-black uppercase tracking-wider text-[10px] text-right">ALIQ.</th>
              <th className="px-4 py-3 text-black font-black uppercase tracking-wider text-[10px] text-right">DEDUÇÃO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.map((row, idx) => {
              const isHighlighted = highlightAmount > (row.limitMin || 0) && (!row.limitMax || highlightAmount <= row.limitMax);
              return (
                <tr key={idx} className={`${isHighlighted ? highlightColor : ''} transition-colors`}>
                  <td className={`px-4 py-3 text-black ${isHighlighted ? 'font-bold' : 'font-medium'}`}>
                    {row.limitMax 
                      ? `Até ${formatCurrency(row.limitMax)}` 
                      : `Acima de ${formatCurrency(row.limitMin || 0)}`}
                  </td>
                  <td className={`px-4 py-3 text-right text-black ${isHighlighted ? 'font-bold' : 'font-medium'}`}>
                    {(row.rate * 100).toFixed(1)}%
                  </td>
                  <td className={`px-4 py-3 text-right text-black ${isHighlighted ? 'font-bold' : 'font-medium'}`}>
                    {formatCurrency(row.deduction)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaxTable;
