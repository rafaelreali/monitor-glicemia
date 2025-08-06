
import React from 'react';


function GlucoseList({ readings, weeklySummaries, monthlySummaries, onDelete, onEdit }) {
  const formatDateTime = (timestamp) => {
   if (!timestamp || typeof timestamp.toDate !== 'function') {
      return 'Processando...'; 
    }
    
    
    const date = timestamp.toDate();
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false, 
    };
    return new Intl.DateTimeFormat('pt-BR', options).format(date);
  };

 
  const formatWeekStartDate = (date) => {
    
    if (!date) return 'Data inválida';
    const options = { year: 'numeric', month: 'short', day: '2-digit' };
    return new Intl.DateTimeFormat('pt-BR', options).format(date);
  };

 
  const formatMonthName = (year, monthIndex) => {
    const date = new Date(year, monthIndex);
    const options = { year: 'numeric', month: 'long' };
    return new Intl.DateTimeFormat('pt-BR', options).format(date);
  };

  return (
    <div className="mt-8 bg-white bg-opacity-10 rounded-lg shadow-inner p-6">
      <h2 className="text-2xl font-semibold text-center mb-6 text-white">Resumos e Leituras</h2>

      {/* Secção de Resumos */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resumos Semanais */}
        <div className="bg-white bg-opacity-15 rounded-lg p-4 shadow-md">
          <h3 className="text-xl font-semibold mb-3 text-white text-center">Resumos Semanais</h3>
          {Object.keys(weeklySummaries).length === 0 ? (
            <p className="text-white text-opacity-70 text-center">Nenhum resumo semanal disponível.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
              {Object.entries(weeklySummaries)
                .sort(([keyA], [keyB]) => keyB.localeCompare(keyA))
                .map(([weekKey, summary]) => (
                  <div key={weekKey} className="bg-white bg-opacity-10 rounded-md p-3 flex justify-between items-center">
                    <span className="text-sm text-white text-opacity-80 font-medium">
                      Semana de {formatWeekStartDate(summary.startDate)}:
                    </span>
                    <span className="text-lg font-bold text-white">
                      {summary.average.toFixed(1)} mg/dL
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
        <div className="bg-white bg-opacity-15 rounded-lg p-4 shadow-md">
          <h3 className="text-xl font-semibold mb-3 text-white text-center">Resumos Mensais</h3>
          {Object.keys(monthlySummaries).length === 0 ? (
            <p className="text-white text-opacity-70 text-center">Nenhum resumo mensal disponível.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
              {Object.entries(monthlySummaries)
                .sort(([keyA], [keyB]) => keyB.localeCompare(keyA))
                .map(([monthKey, summary]) => (
                  <div key={monthKey} className="bg-white bg-opacity-10 rounded-md p-3 flex justify-between items-center">
                    <span className="text-sm text-white text-opacity-80 font-medium">
                      {formatMonthName(summary.year, summary.month)}:
                    </span>
                    <span className="text-lg font-bold text-white">
                      {summary.average.toFixed(1)} mg/dL
                    </span>
                    </div>
                ))}
            </div>
          )}
        </div>
      </div>
      <h2 className="text-2xl font-semibold text-center mb-4 text-white">Minhas Leituras Detalhadas</h2>
      {readings.length === 0 ? (
        <p className="text-white text-opacity-70 text-center">Nenhuma leitura registrada ainda.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white bg-opacity-5 rounded-lg text-white">
            <thead>
              <tr className="bg-white bg-opacity-10">
                <th className="py-2 px-4 text-left text-sm font-medium text-white text-opacity-80 rounded-tl-lg">Valor (mg/dL)</th>
                <th className="py-2 px-4 text-left text-sm font-medium text-white text-opacity-80">Data e Hora</th>
                <th className="py-2 px-4 text-left text-sm font-medium text-white text-opacity-80 rounded-tr-lg">Notas</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading) => (
                <tr key={reading.id} className="border-t border-white border-opacity-10 hover:bg-white hover:bg-opacity-10">
                  <td className="py-3 px-4 text-lg font-bold">{reading.value}</td>
                  <td className="py-3 px-4 text-sm">{formatDateTime(reading.timestamp)}</td>
                  <td className="py-3 px-4 text-sm text-white text-opacity-70">{reading.notes || '-'}</td>
                  <td className="py-3 px-4 flex items-center space-x-2">
                    <button
                      onClick={() => onEdit(reading)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1 px-2 rounded-md"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => onDelete(reading.id)}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-2 rounded-md"
                    >
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default GlucoseList;