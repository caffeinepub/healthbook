import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const STORAGE_KEY = "healthbook_patient";

export interface PatientInfo {
  name: string;
  contact: string;
  registeredAt: string;
}

interface PatientContextValue {
  patient: PatientInfo | null;
  setPatient: (info: PatientInfo) => void;
  clearPatient: () => void;
  isRegisterModalOpen: boolean;
  openRegisterModal: () => void;
  closeRegisterModal: () => void;
}

const PatientContext = createContext<PatientContextValue | null>(null);

export function PatientProvider({ children }: { children: React.ReactNode }) {
  const [patient, setPatientState] = useState<PatientInfo | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored) as PatientInfo;
    } catch {
      /* ignore */
    }
    return null;
  });

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Auto-open modal on first load if not registered
  useEffect(() => {
    if (!patient) {
      // Small delay to avoid flash on initial load
      const timer = setTimeout(() => setIsRegisterModalOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [patient]);

  const setPatient = useCallback((info: PatientInfo) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(info));
    setPatientState(info);
  }, []);

  const clearPatient = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setPatientState(null);
  }, []);

  const openRegisterModal = useCallback(() => {
    setIsRegisterModalOpen(true);
  }, []);

  const closeRegisterModal = useCallback(() => {
    setIsRegisterModalOpen(false);
  }, []);

  return (
    <PatientContext.Provider
      value={{
        patient,
        setPatient,
        clearPatient,
        isRegisterModalOpen,
        openRegisterModal,
        closeRegisterModal,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error("usePatient must be used within PatientProvider");
  return ctx;
}
