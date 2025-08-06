import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

function GlucoseForm({ db, userId, appId }) {
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!value || isNaN(value) || value <= 0) {
      setError('Por favor, insira um valor de glicemia válido.');
      return;
    }

    try {
     
      const readingsCollectionRef = collection(db, `artifacts/${appId}/users/${userId}/glucoseReadings`);
      
    
      await addDoc(readingsCollectionRef, {
        value: Number(value),
        notes: notes,
        timestamp: serverTimestamp() 
      });

     
      setValue('');
      setNotes('');
      setSuccess('Leitura registrada com sucesso!');
      
     
      setTimeout(() => setSuccess(null), 3000);

    } catch (e) {
      console.error("Erro ao adicionar leitura: ", e);
      setError('Ocorreu um erro ao registrar a leitura. Tente novamente.');
    }
  };

  return (
    <div className="mb-8 bg-white bg-opacity-10 rounded-lg shadow-inner p-6">
      <h2 className="text-2xl font-semibold text-center mb-4 text-white">Registrar Nova Leitura</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="glucoseValue" className="block text-white text-opacity-80 text-sm font-bold mb-2">
            Valor da Glicemia (mg/dL):
          </label>
          <input
            id="glucoseValue"
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition-all duration-200"
            placeholder="Ex: 95"
            required
          />
        </div>
        <div>
          <label htmlFor="notes" className="block text-white text-opacity-80 text-sm font-bold mb-2">
            Notas (opcional):
          </label>
          <input
            id="notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition-all duration-200"
            placeholder="Ex: Em jejum, após o almoço..."
          />
        </div>
        <button
          type="submit"
          className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline w-full transition-all duration-300 shadow-md"
        >
          Adicionar Leitura
        </button>
      </form>
      {error && <p className="mt-4 text-center text-red-400 bg-red-900 bg-opacity-50 p-2 rounded-lg">{error}</p>}
      {success && <p className="mt-4 text-center text-green-300 bg-green-900 bg-opacity-50 p-2 rounded-lg">{success}</p>}
    </div>
  );
}

export default GlucoseForm;