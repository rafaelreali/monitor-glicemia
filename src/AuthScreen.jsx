import React, { useState, useEffect } from 'react';

function AuthScreen({ onLogin, onRegister, authError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); 

  
  useEffect(() => {
    setMessage('');
    setMessageType('');
  }, [authError, isRegistering]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); 

    if (!email || !password) {
      setMessage('Por favor, preencha o e-mail e a palavra-passe.');
      setMessageType('error');
      return;
    }

    let result;
    if (isRegistering) {
      result = await onRegister(email, password);
      if (result.success) {
        setMessage('Registo bem-sucedido! A iniciar sessão...');
        setMessageType('success');
      } else {
       
        setMessage(result.message || 'Ocorreu um erro no registo.');
        setMessageType('error');
      }
    } else {
      result = await onLogin(email, password);
      if (result.success) {
        setMessage('Sessão iniciada com sucesso!');
        setMessageType('success');
      } else {
       
        setMessage(result.message || 'Ocorreu um erro ao iniciar sessão.');
        setMessageType('error');
      }
    }
  };


  return (
    <div className="p-6 bg-white bg-opacity-10 rounded-lg shadow-inner mb-8">
      <h2 className="text-2xl font-semibold text-center mb-4 text-white">
        {isRegistering ? 'Registrar Conta' : 'Iniciar Sessão'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-white text-opacity-80 text-sm font-bold mb-2">
            E-mail:
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition-all duration-200"
            placeholder="o.seu.email@exemplo.com"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-white text-opacity-80 text-sm font-bold mb-2">
            Palavra-passe:
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition-all duration-200"
            placeholder="Mínimo 6 caracteres"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline w-full transition-all duration-300 shadow-md"
        >
          {isRegistering ? 'Registrar' : 'Iniciar Sessão'}
        </button>
      </form>

      <button
        onClick={() => setIsRegistering(!isRegistering)}
        className="mt-4 text-white text-opacity-80 hover:text-white transition-colors duration-200 text-sm w-full text-center"
      >
        {isRegistering ? 'Já tem conta? Iniciar sessão.' : 'Não tem conta? Registrar-se.'}
      </button>

      {/* Mensagem de erro unificada */}
      {(message || authError) && (
        <div
          className={`mt-4 p-3 rounded-lg text-center ${
  
            messageType === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white`}
        >
        
          {message || authError}
        </div>
      )}
    </div>
  );
}

export default AuthScreen;