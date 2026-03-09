import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    START_DATE: '@vct_start_date',
    COMPLETED_WORKOUTS: '@vct_completed_workouts',
    CURRENT_WEEK: '@vct_current_week',
};

// Salva a data de início do programa
export const saveStartDate = async (date) => {
    try {
        await AsyncStorage.setItem(KEYS.START_DATE, date.toISOString());
    } catch (e) {
        console.error('Error saving start date:', e);
    }
};

// Lê a data de início do programa
export const getStartDate = async () => {
    try {
        const value = await AsyncStorage.getItem(KEYS.START_DATE);
        return value ? new Date(value) : null;
    } catch (e) {
        console.error('Error getting start date:', e);
        return null;
    }
};

// Calcula semana e dia atual com base na data de início
export const getCurrentWeekAndDay = (startDate) => {
    if (!startDate) return { week: 1, cycleIndex: 0 };
    const now = new Date();
    const diffTime = Math.abs(now - startDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const week = Math.min(Math.floor(diffDays / 7) + 1, 8);
    const cycleIndex = diffDays % 7;
    return { week, cycleIndex, totalDays: diffDays };
};

// Salva treino completo
export const markWorkoutComplete = async (dateString, dayId) => {
    try {
        const existing = await getCompletedWorkouts();
        existing[dateString] = { dayId, completedAt: new Date().toISOString() };
        await AsyncStorage.setItem(KEYS.COMPLETED_WORKOUTS, JSON.stringify(existing));
    } catch (e) {
        console.error('Error saving workout:', e);
    }
};

// Lê treinos completos
export const getCompletedWorkouts = async () => {
    try {
        const value = await AsyncStorage.getItem(KEYS.COMPLETED_WORKOUTS);
        return value ? JSON.parse(value) : {};
    } catch (e) {
        console.error('Error getting workouts:', e);
        return {};
    }
};

// Reseta todos os dados
export const resetAllData = async () => {
    try {
        await AsyncStorage.multiRemove([
            KEYS.START_DATE,
            KEYS.COMPLETED_WORKOUTS,
            KEYS.CURRENT_WEEK,
        ]);
    } catch (e) {
        console.error('Error resetting data:', e);
    }
};

// Formata data para chave de armazenamento
export const formatDateKey = (date = new Date()) => {
    return date.toISOString().split('T')[0];
};
