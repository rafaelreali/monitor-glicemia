import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { getFirestore, collection, query, onSnapshot, doc, deleteDoc, updateDoc} from 'firebase/firestore';


import GlucoseForm from './GlucoseForm';
import GlucoseList from './GlucoseList';
import AuthScreen from './AuthScreen';
import EditReadingModal from './EditReadingModal';

function App() {
 
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [weeklySummaries, setWeeklySummaries] = useState({});
  const [monthlySummaries, setMonthlySummaries] = useState({});
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentReading, setCurrentReading] = useState(null);
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
  measurementId: import.meta.env.VITE_MEASUREMENT_ID
};

  const appId = 'default-app-id';


  useEffect(() => {
    try {
      const app = initializeApp(firebaseConfig);
      const authInstance = getAuth(app);
      const dbInstance = getFirestore(app);
      setAuth(authInstance);
      setDb(dbInstance);

      onAuthStateChanged(authInstance, (user) => {
        if (user) {
          setUserId(user.uid);
          setUserEmail(user.email);
          setAuthError(null);
        } else {
          setUserId(null);
          setUserEmail(null);
        }
        setLoading(false);
      });
    } catch (e) {
      console.error("Erro ao inicializar Firebase:", e);
      setError(`Erro ao carregar a aplicação: ${e.message || 'Erro desconhecido'}.`);
      setLoading(false);
    }
  }, []);
  
  const handleOpenEditModal = (reading) => {
    setCurrentReading(reading);
    setIsEditModalOpen(true);
  }

  const handleCloseEditModal =() => {
    setCurrentReading(null);
    setIsEditModalOpen(false)
  }

  const handleSaveEdit = async (readingId, updatedData) => {
    try {
      const readingDocRef = doc(db, `artifacts/${appId}/users/${userId}/glucoseReadings`, readingId);
      await updateDoc(readingDocRef, updatedData);
      handleCloseEditModal();
    } catch (e) {
      console.error("Erro ao atualizar o registo: ", e);
      setError("Ocorreu um erro ao salvar as alterações.");
    }
  };
  const handleRegister = async (email, password) => {
    if (!auth) return { success: false, message: "Serviço de autenticação não disponível." };
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (e) {
      setAuthError(e.message);
      return { success: false, message: e.message };
    }
  };

  const handleLogin = async (email, password) => {
    if (!auth) return { success: false, message: "Serviço de autenticação não disponível." };
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (e) {
      setAuthError(e.message);
      return { success: false, message: e.message };
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setReadings([]);
      setWeeklySummaries({});
      setMonthlySummaries({});
    } catch (e) {
      console.error("Erro ao fazer logout:", e);
      setError("Erro ao terminar a sessão.");
    }
  };

  const handleDelete = async (readingId) => {
    if (window.confirm("Tem a certeza que deseja remover este registro? Esta ação não pode ser desfeita.")) {
     try{
      const readgingDocRef = doc(db, `artifacts/${appId}/users/${userId}/glucoseReadings`, readingId);
      await deleteDoc(readgingDocRef);
      console.log("Registro removido com sucesso!");
     } catch (e) {
      console.error("Erro ao remover o registro:", e);
      setError("Ocorreu um erro ao tentar remover o registro")
     }
    }
  };
  useEffect(() => {
    if (!db || !userId) {
      setReadings([]);
      return;
    }
    const readingsCollectionRef = collection(db, `artifacts/${appId}/users/${userId}/glucoseReadings`);
    const q = query(readingsCollectionRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedReadings = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      fetchedReadings.sort((a, b) => {
        const dateA = a.timestamp?.toDate() || 0;
        const dateB = b.timestamp?.toDate() || 0;
        return dateB - dateA;
      });
      setReadings(fetchedReadings);

    }, (e) => {
      console.error("Erro ao buscar leituras:", e);
      setError("Erro ao carregar as suas leituras.");
    });
    return () => unsubscribe();
  }, [db, userId, appId]);

  useEffect(() => {
    const validReadings = readings.filter(
      (reading) => reading.timestamp && typeof reading.timestamp.toDate === 'function'
    );

    const getStartOfWeek = (date) => {
      const d = new Date(date);
      const day = d.getDay();
      d.setDate(d.getDate() - day);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    const newWeeklySummaries = validReadings.reduce((acc, reading) => {
      const date = reading.timestamp.toDate();
      const startOfWeek = getStartOfWeek(date);
      const weekKey = startOfWeek.toISOString().split('T')[0];
      if (!acc[weekKey]) {
        acc[weekKey] = { total: 0, count: 0, average: 0, startDate: startOfWeek };
      }
      acc[weekKey].total += reading.value;
      acc[weekKey].count += 1;
      acc[weekKey].average = acc[weekKey].total / acc[weekKey].count;
      return acc;
    }, {});

    const newMonthlySummaries = validReadings.reduce((acc, reading) => {
      const date = reading.timestamp.toDate();
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[monthKey]) {
        acc[monthKey] = { total: 0, count: 0, average: 0, year: date.getFullYear(), month: date.getMonth() };
      }
      acc[monthKey].total += reading.value;
      acc[monthKey].count += 1;
      acc[monthKey].average = acc[monthKey].total / acc[monthKey].count;
      return acc;
    }, {});

    setWeeklySummaries(newWeeklySummaries);
    setMonthlySummaries(newMonthlySummaries);
  }, [readings]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-600 text-white text-2xl">A carregar...</div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center bg-red-600 text-white text-2xl">Erro: {error}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-400 to-purple-600 text-white font-inter p-4">
      <div className="bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-lg shadow-xl p-8 w-full max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-6 drop-shadow-lg">Monitor de Glicemia</h1>
        {!userId ? (
          <AuthScreen onLogin={handleLogin} onRegister={handleRegister} authError={authError} />
        ) : (
          <>
            <div className="text-center mb-6">
              <p className="text-sm text-white text-opacity-80 break-all">
                Sessão iniciada como: <span className="font-semibold">{userEmail || userId}</span>
              </p>
              <button
                onClick={handleLogout}
                className="mt-2 bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded-lg text-sm focus:outline-none focus:shadow-outline transition-all duration-300 shadow-md"
              >
                Terminar Sessão
              </button>
            </div>
            <GlucoseForm db={db} userId={userId} appId={appId} />
            <GlucoseList 
            readings={readings}
            weeklySummaries={weeklySummaries} 
            monthlySummaries={monthlySummaries} 
            onDelete={handleDelete}
            onEdit={handleOpenEditModal} />
             <EditReadingModal 
              isOpen={isEditModalOpen}
              onClose={handleCloseEditModal}
              reading={currentReading}
              onSave={handleSaveEdit}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;