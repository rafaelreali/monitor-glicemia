import React, { useState, useEffect } from 'react';

function EditReadingModal({ isOpen, onClose, reading, onSave }) {
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (reading) {
      setValue(reading.value);
      setNotes(reading.notes || '');
    }
  }, [reading]);

  if (!isOpen) {
    return null;
  }

  const handleSaveChanges = (e) => {
    e.preventDefault();
    onSave(reading.id, {
      value: Number(value),
      notes: notes,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white text-center mb-4">Editar Leitura</h2>
        <form onSubmit={handleSaveChanges}>
          <div className="space-y-4">
            <div>
              <label htmlFor="editValue" className="block text-white text-opacity-80 text-sm font-bold mb-2">
                Valor (mg/dL):
              </label>
              <input
                id="editValue"
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                required
              />
            </div>
            <div>
              <label htmlFor="editNotes" className="block text-white text-opacity-80 text-sm font-bold mb-2">
                Notas:
              </label>
              <input
                id="editNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditReadingModal;