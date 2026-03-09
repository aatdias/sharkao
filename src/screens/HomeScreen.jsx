import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WORKOUTS, PE_SCHEDULE, WEEKLY_CYCLE, DAILY_INSTRUCTIONS } from '../data/workouts';
import { CYCLES } from '../data/cycles';
import {
    getCompletedWorkouts,
    formatDateKey,
} from '../utils/storage';
import PEBadge from '../components/PEBadge';

const PROGRAMS = [
    {
        key: 'original',
        label: 'Original',
        emoji: '🏋️',
        color: '#BB86FC',
        description: 'Hipertrofia 8 Semanas',
        cycle: WEEKLY_CYCLE,
        peSchedule: PE_SCHEDULE,
    },
    {
        key: 'bulking',
        label: 'Bulking',
        emoji: '🏋️',
        color: '#1565C0',
        description: 'Hipertrofia Máxima',
        cycle: CYCLES.find(c => c.id === 'bulking_1')?.weeklyCycle || [],
        peSchedule: CYCLES.find(c => c.id === 'bulking_1')?.peSchedule || PE_SCHEDULE,
    },
    {
        key: 'cutting',
        label: 'Cutting',
        emoji: '✂️',
        color: '#FF6F00',
        description: 'Definição Total',
        cycle: CYCLES.find(c => c.id === 'cutting_1')?.weeklyCycle || [],
        peSchedule: CYCLES.find(c => c.id === 'cutting_1')?.peSchedule || PE_SCHEDULE,
    },
];

// Retorna só os dias de treino (sem descanso) de um ciclo
const getWorkoutDays = (cycle) => cycle.filter(d => d.type === 'workout');

export default function HomeScreen({ navigation }) {
    const [completedWorkouts, setCompletedWorkouts] = useState({});
    const [selectedProgram, setSelectedProgram] = useState('original');
    // dayIndexes: { original: 0, bulking: 0, cutting: 0 } — índice dentro de getWorkoutDays()
    const [dayIndexes, setDayIndexes] = useState({ original: 0, bulking: 0, cutting: 0 });
    // semana calculada pelo índice do dia (cada 5 dias = 1 semana)
    const week = Math.floor(dayIndexes[selectedProgram] / 5) + 1;

    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        try {
            const savedProgram = await AsyncStorage.getItem('@selected_program');
            if (savedProgram) setSelectedProgram(savedProgram);

            const savedIndexes = await AsyncStorage.getItem('@day_indexes');
            if (savedIndexes) setDayIndexes(JSON.parse(savedIndexes));
        } catch (_) { }

        const completed = await getCompletedWorkouts();
        setCompletedWorkouts(completed);
    };

    const selectProgram = async (key) => {
        setSelectedProgram(key);
        try {
            await AsyncStorage.setItem('@selected_program', key);
        } catch (_) { }
    };

    const changeDay = async (delta) => {
        const program = PROGRAMS.find(p => p.key === selectedProgram);
        const workoutDays = getWorkoutDays(program.cycle);
        const current = dayIndexes[selectedProgram] || 0;
        const next = Math.max(0, Math.min(workoutDays.length - 1, current + delta));
        const updated = { ...dayIndexes, [selectedProgram]: next };
        setDayIndexes(updated);
        try {
            await AsyncStorage.setItem('@day_indexes', JSON.stringify(updated));
        } catch (_) { }
    };

    const program = PROGRAMS.find(p => p.key === selectedProgram) || PROGRAMS[0];
    const workoutDays = getWorkoutDays(program.cycle);
    const currentDayIndex = dayIndexes[selectedProgram] || 0;
    const todayCycleEntry = workoutDays[currentDayIndex];
    const todayWorkout = todayCycleEntry ? WORKOUTS[todayCycleEntry.day] : null;
    const safeWeek = Math.min(week, 8);
    const pe = program.peSchedule[safeWeek] || program.peSchedule[1];

    const totalDays = workoutDays.length;
    const canPrev = currentDayIndex > 0;
    const canNext = currentDayIndex < totalDays - 1;

    // Número sequencial do dia (D1, D2...)
    const displayDayNumber = currentDayIndex + 1;

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={styles.headerWrapper}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <View style={styles.header}>
                    <Text style={styles.brand}>SHARKÃO CONSULTORIA</Text>
                    <View style={styles.weekBadge}>
                        <Text style={styles.weekBadgeText}>SEMANA {safeWeek}/8</Text>
                    </View>
                </View>
            </View>

            {/* Seletor de Programa */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Meu Programa</Text>
                <View style={styles.programRow}>
                    {PROGRAMS.map(p => (
                        <TouchableOpacity
                            key={p.key}
                            style={[
                                styles.programCard,
                                selectedProgram === p.key && {
                                    borderColor: p.color,
                                    backgroundColor: p.color + '22',
                                },
                            ]}
                            onPress={() => selectProgram(p.key)}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.programEmoji}>{p.emoji}</Text>
                            <Text style={[
                                styles.programLabel,
                                selectedProgram === p.key && { color: p.color },
                            ]}>
                                {p.label}
                            </Text>
                            <Text style={styles.programDesc}>{p.description}</Text>
                            {selectedProgram === p.key && (
                                <View style={[styles.programActiveDot, { backgroundColor: p.color }]} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Navegador de dia */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Dia do Treino</Text>
                <View style={styles.dayNav}>
                    <TouchableOpacity
                        style={[styles.dayNavBtn, !canPrev && styles.dayNavBtnDisabled]}
                        onPress={() => changeDay(-1)}
                        disabled={!canPrev}
                    >
                        <Text style={[styles.dayNavArrow, !canPrev && { color: '#444' }]}>‹</Text>
                    </TouchableOpacity>

                    <View style={[styles.dayNavCenter, { borderColor: program.color }]}>
                        <Text style={[styles.dayNavLabel, { color: program.color }]}>
                            D{displayDayNumber}
                        </Text>
                        <Text style={styles.dayNavSub}>
                            {todayWorkout?.title || 'Treino'}
                        </Text>
                        <Text style={styles.dayNavCount}>
                            {displayDayNumber} de {totalDays} treinos
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.dayNavBtn, !canNext && styles.dayNavBtnDisabled]}
                        onPress={() => changeDay(1)}
                        disabled={!canNext}
                    >
                        <Text style={[styles.dayNavArrow, !canNext && { color: '#444' }]}>›</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* PE da semana */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Intensidade da Semana</Text>
                <PEBadge
                    level={pe?.label}
                    description={pe?.description}
                    color={pe?.color}
                />
            </View>

            {/* Card de hoje */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Treino Selecionado</Text>
                {todayWorkout ? (
                    <TouchableOpacity
                        style={[styles.workoutCard, { borderColor: todayWorkout?.color || program.color }]}
                        onPress={() => navigation.navigate('Workout', { dayId: todayCycleEntry?.day, week: safeWeek })}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.workoutEmoji}>{todayWorkout?.emoji}</Text>
                        <View style={styles.workoutInfo}>
                            <Text style={styles.workoutTitle}>{todayWorkout?.title}</Text>
                            <Text style={styles.workoutSubtitle}>{todayWorkout?.subtitle}</Text>
                            <Text style={styles.exerciseCount}>
                                {todayWorkout?.exercises?.length} exercícios
                            </Text>
                        </View>
                        <View style={[styles.dayBadge, { backgroundColor: todayWorkout?.color || program.color }]}>
                            <Text style={styles.dayBadgeText}>D{displayDayNumber}</Text>
                        </View>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.restCard}>
                        <Text style={styles.restEmoji}>😴</Text>
                        <Text style={styles.restTitle}>Nenhum treino</Text>
                        <Text style={styles.restSub}>Selecione um dia válido</Text>
                    </View>
                )}
            </View>

            {/* Todos os dias do programa */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Dias do Programa</Text>
                <View style={styles.weekRow}>
                    {workoutDays.map((day, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => {
                                const updated = { ...dayIndexes, [selectedProgram]: i };
                                setDayIndexes(updated);
                                AsyncStorage.setItem('@day_indexes', JSON.stringify(updated)).catch(() => { });
                            }}
                            style={[
                                styles.weekDay,
                                i === currentDayIndex
                                    ? { borderColor: program.color, backgroundColor: program.color + '22' }
                                    : {},
                            ]}
                        >
                            <Text style={[
                                styles.weekDayText,
                                i === currentDayIndex && { color: program.color, fontWeight: 'bold' },
                            ]}>
                                D{i + 1}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Lembretes do dia */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Lembretes do Dia</Text>
                {DAILY_INSTRUCTIONS.daily.map((item) => (
                    <View key={item.id} style={styles.reminderCard}>
                        <Text style={styles.reminderEmoji}>{item.icon}</Text>
                        <View>
                            <Text style={styles.reminderTitle}>{item.title}</Text>
                            <Text style={styles.reminderDesc}>{item.description}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Botões rápidos */}
            <View style={styles.quickActions}>
                <TouchableOpacity
                    style={styles.quickBtn}
                    onPress={() => navigation.navigate('Instructions')}
                >
                    <Text style={styles.quickBtnText}>📋 Instruções</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickBtn}
                    onPress={() => navigation.navigate('Progress')}
                >
                    <Text style={styles.quickBtnText}>📅 Progresso</Text>
                </TouchableOpacity>
            </View>

            {/* Ciclos */}
            <TouchableOpacity
                style={styles.cyclesBtn}
                onPress={() => navigation.navigate('Cycles')}
                activeOpacity={0.85}
            >
                <Text style={styles.cyclesBtnEmoji}>💊</Text>
                <View style={styles.cyclesBtnInfo}>
                    <Text style={styles.cyclesBtnTitle}>Ciclos</Text>
                    <Text style={styles.cyclesBtnSub}>Guia de ciclos anabolizantes</Text>
                </View>
                <Text style={styles.cyclesBtnArrow}>→</Text>
            </TouchableOpacity>

            <View style={{ height: 32 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        paddingHorizontal: 16,
    },
    headerWrapper: {
        alignItems: 'center',
        paddingTop: 20,
    },
    logo: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: '#BB86FC',
        marginBottom: 8,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        paddingBottom: 12,
    },
    brand: {
        color: '#BB86FC',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1.5,
    },
    weekBadge: {
        backgroundColor: '#BB86FC33',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: '#BB86FC',
    },
    weekBadgeText: {
        color: '#BB86FC',
        fontSize: 12,
        fontWeight: 'bold',
    },
    section: { marginTop: 20 },
    sectionTitle: {
        color: '#888',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        marginBottom: 10,
    },
    // Program selector
    programRow: { flexDirection: 'row', gap: 10 },
    programCard: {
        flex: 1,
        backgroundColor: '#1A1A2E',
        borderRadius: 14,
        padding: 12,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#2A2A40',
        position: 'relative',
    },
    programEmoji: { fontSize: 24, marginBottom: 4 },
    programLabel: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    programDesc: { color: '#666', fontSize: 10, marginTop: 2, textAlign: 'center' },
    programActiveDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    // Day navigator
    dayNav: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dayNavBtn: {
        width: 44,
        height: 70,
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    dayNavBtnDisabled: {
        backgroundColor: '#111118',
        borderColor: '#1a1a1a',
    },
    dayNavArrow: {
        color: '#BB86FC',
        fontSize: 32,
        fontWeight: 'bold',
        lineHeight: 36,
    },
    dayNavCenter: {
        flex: 1,
        backgroundColor: '#1A1A2E',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 2,
    },
    dayNavLabel: {
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    dayNavSub: {
        color: '#ccc',
        fontSize: 13,
        marginTop: 2,
        textAlign: 'center',
        paddingHorizontal: 8,
    },
    dayNavCount: {
        color: '#555',
        fontSize: 11,
        marginTop: 4,
    },
    // Workout card
    restCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    restEmoji: { fontSize: 40 },
    restTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 8 },
    restSub: { color: '#888', fontSize: 13, marginTop: 4 },
    workoutCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        gap: 12,
    },
    workoutEmoji: { fontSize: 36 },
    workoutInfo: { flex: 1 },
    workoutTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    workoutSubtitle: { color: '#aaa', fontSize: 13, marginTop: 2 },
    exerciseCount: { color: '#888', fontSize: 12, marginTop: 4 },
    dayBadge: {
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    dayBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    // Week row
    weekRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    weekDay: {
        width: 44,
        height: 44,
        backgroundColor: '#1A1A2E',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    weekDayText: { color: '#888', fontSize: 11, fontWeight: '600' },
    // Reminders
    reminderCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    reminderEmoji: { fontSize: 24 },
    reminderTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
    reminderDesc: { color: '#aaa', fontSize: 12, marginTop: 2 },
    // Quick actions
    quickActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
    quickBtn: {
        flex: 1,
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    quickBtnText: { color: '#ddd', fontSize: 13, fontWeight: '600' },
    // Cycles button
    cyclesBtn: {
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#BB86FC',
        marginTop: 12,
        gap: 12,
    },
    cyclesBtnEmoji: { fontSize: 32 },
    cyclesBtnInfo: { flex: 1 },
    cyclesBtnTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    cyclesBtnSub: { color: '#aaa', fontSize: 12, marginTop: 2 },
    cyclesBtnArrow: { color: '#BB86FC', fontSize: 20, fontWeight: 'bold' },
});
