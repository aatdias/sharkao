import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, StatusBar,
    TouchableOpacity, Alert,
} from 'react-native';
import { WORKOUTS, WEEKLY_CYCLE, PE_SCHEDULE } from '../data/workouts';
import {
    getStartDate, getCompletedWorkouts, resetAllData, saveStartDate, formatDateKey
} from '../utils/storage';

// ─── Helpers ────────────────────────────────────────────────────────────────

const CYCLE_LABEL = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function ProgressScreen({ navigation }) {
    const [tab, setTab] = useState('progresso'); // 'progresso' | 'plano'
    const [startDate, setStartDate] = useState(null);
    const [completedWorkouts, setCompletedWorkouts] = useState({});

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        const sd = await getStartDate();
        setStartDate(sd);
        const completed = await getCompletedWorkouts();
        setCompletedWorkouts(completed);
    };

    const getWeekData = (weekNum) => {
        if (!startDate) return [];
        const days = [];
        const startOfWeek = new Date(startDate);
        startOfWeek.setDate(startOfWeek.getDate() + (weekNum - 1) * 7);
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(d.getDate() + i);
            const key = formatDateKey(d);
            const cycle = WEEKLY_CYCLE[i];
            const isDone = !!completedWorkouts[key];
            const isToday = key === formatDateKey();
            days.push({ date: d, key, cycle, isDone, isToday, dayIndex: i });
        }
        return days;
    };

    const getWeekCompletion = (weekNum) => {
        const days = getWeekData(weekNum);
        const trainDays = days.filter(d => d.cycle.type === 'workout');
        const doneDays = trainDays.filter(d => d.isDone);
        return { total: trainDays.length, done: doneDays.length };
    };

    const totalWorkouts = Object.keys(completedWorkouts).length;
    const currentWeek = startDate
        ? Math.min(Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24 * 7)) + 1, 8)
        : 1;

    const handleReset = () => {
        Alert.alert(
            '⚠️ Resetar Programa',
            'Isso vai apagar todo seu progresso e reiniciar da Semana 1. Tem certeza?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Resetar', style: 'destructive',
                    onPress: async () => {
                        await resetAllData();
                        const newDate = new Date();
                        await saveStartDate(newDate);
                        setStartDate(newDate);
                        setCompletedWorkouts({});
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>📅 Programa 8 Semanas</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, tab === 'progresso' && styles.tabActive]}
                    onPress={() => setTab('progresso')}
                >
                    <Text style={[styles.tabText, tab === 'progresso' && styles.tabTextActive]}>
                        📊 Progresso
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, tab === 'plano' && styles.tabActive]}
                    onPress={() => setTab('plano')}
                >
                    <Text style={[styles.tabText, tab === 'plano' && styles.tabTextActive]}>
                        📋 Planejamento
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

                {/* ═══ TAB PROGRESSO ═══════════════════════════════════════ */}
                {tab === 'progresso' && (
                    <>
                        {/* Stats */}
                        <View style={styles.statsRow}>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>{totalWorkouts}</Text>
                                <Text style={styles.statLabel}>Treinos feitos</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>{currentWeek}</Text>
                                <Text style={styles.statLabel}>Semana atual</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>{Math.round((totalWorkouts / 40) * 100)}%</Text>
                                <Text style={styles.statLabel}>Do programa</Text>
                            </View>
                        </View>

                        {/* 8 semanas */}
                        {Array.from({ length: 8 }).map((_, wi) => {
                            const weekNum = wi + 1;
                            const pe = PE_SCHEDULE[weekNum];
                            const completion = getWeekCompletion(weekNum);
                            const weekDays = getWeekData(weekNum);
                            const isCurrentWeek = currentWeek === weekNum;

                            return (
                                <View key={weekNum} style={[styles.weekCard, isCurrentWeek && styles.weekCardActive]}>
                                    <View style={styles.weekHeader}>
                                        <View>
                                            <Text style={styles.weekTitle}>Semana {weekNum}</Text>
                                            <Text style={[styles.weekPE, { color: pe?.color }]}>
                                                {pe?.label} — {pe?.description}
                                            </Text>
                                        </View>
                                        <View style={[styles.weekProgress, { borderColor: pe?.color }]}>
                                            <Text style={[styles.weekProgressText, { color: pe?.color }]}>
                                                {completion.done}/{completion.total}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.daysRow}>
                                        {weekDays.map((day, di) => {
                                            const isRest = day.cycle.type === 'rest';
                                            const workout = isRest ? null : WORKOUTS[day.cycle.day];
                                            const CellComponent = isRest ? View : TouchableOpacity;
                                            return (
                                                <CellComponent
                                                    key={di}
                                                    onPress={isRest ? undefined : () =>
                                                        navigation.navigate('Workout', { dayId: day.cycle.day, week: weekNum })
                                                    }
                                                    style={[
                                                        styles.dayCell,
                                                        day.isToday && styles.dayCellToday,
                                                        day.isDone && styles.dayCellDone,
                                                        isRest && styles.dayCellRest,
                                                        !isRest && styles.dayCellTappable,
                                                    ]}
                                                >
                                                    {day.isDone ? (
                                                        <Text style={styles.dayCellDoneIcon}>✓</Text>
                                                    ) : isRest ? (
                                                        <Text style={styles.dayCellText}>💤</Text>
                                                    ) : (
                                                        <Text style={styles.dayCellText}>{workout?.emoji || '?'}</Text>
                                                    )}
                                                    <Text style={styles.dayCellLabel}>
                                                        {isRest ? 'RST' : `D${day.cycle.day}`}
                                                    </Text>
                                                </CellComponent>
                                            );
                                        })}
                                    </View>
                                </View>
                            );
                        })}

                        {/* Reset */}
                        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
                            <Text style={styles.resetText}>🔄 Reiniciar Programa</Text>
                        </TouchableOpacity>
                        <Text style={styles.startDateText}>
                            Início: {startDate ? startDate.toLocaleDateString('pt-BR') : 'Hoje'}
                        </Text>
                    </>
                )}

                {/* ═══ TAB PLANEJAMENTO ════════════════════════════════════ */}
                {tab === 'plano' && (
                    <>
                        {/* Ciclo semanal */}
                        <View style={styles.cycleCard}>
                            <Text style={styles.cycleTitle}>📆 Ciclo Semanal</Text>
                            <Text style={styles.cycleDesc}>
                                3 dias treino → 1 descanso → 2 treino → 1 descanso
                            </Text>
                            <View style={styles.cycleRow}>
                                {WEEKLY_CYCLE.map((day, i) => {
                                    const isRest = day.type === 'rest';
                                    const workout = isRest ? null : WORKOUTS[day.day];
                                    return (
                                        <View
                                            key={i}
                                            style={[styles.cycleDot, isRest && styles.cycleDotRest,
                                            !isRest && { borderColor: workout?.color }]}
                                        >
                                            <Text style={styles.cycleDotIcon}>
                                                {isRest ? '💤' : workout?.emoji}
                                            </Text>
                                            <Text style={[styles.cycleDotLabel, { color: isRest ? '#555' : workout?.color }]}>
                                                {isRest ? 'RST' : `D${day.day}`}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>

                        {/* 5 treinos detalhados */}
                        <Text style={styles.planSectionTitle}>OS 5 TREINOS</Text>
                        {Object.values(WORKOUTS).map((workout) => (
                            <TouchableOpacity
                                key={workout.id}
                                style={[styles.planWorkoutCard, { borderColor: workout.color }]}
                                onPress={() => navigation.navigate('Workout', { dayId: workout.id, week: currentWeek })}
                                activeOpacity={0.8}
                            >
                                <View style={styles.planWorkoutHeader}>
                                    <Text style={styles.planWorkoutEmoji}>{workout.emoji}</Text>
                                    <View style={styles.planWorkoutInfo}>
                                        <Text style={styles.planWorkoutTitle}>{workout.title}</Text>
                                        <Text style={styles.planWorkoutSub}>{workout.subtitle}</Text>
                                    </View>
                                    <View style={[styles.planDayBadge, { backgroundColor: workout.color }]}>
                                        <Text style={styles.planDayBadgeText}>DIA {workout.id}</Text>
                                    </View>
                                </View>
                                <View style={styles.planExList}>
                                    {workout.exercises.map((ex, ei) => (
                                        <View key={ex.id} style={styles.planExRow}>
                                            <View style={[styles.planExNum, { backgroundColor: workout.color + '33', borderColor: workout.color }]}>
                                                <Text style={[styles.planExNumText, { color: workout.color }]}>{ei + 1}</Text>
                                            </View>
                                            <View style={styles.planExInfo}>
                                                <Text style={styles.planExName}>{ex.name}</Text>
                                                <Text style={styles.planExDetail}>
                                                    {ex.sets} séries × {ex.reps} · Descanso {ex.rest}s
                                                </Text>
                                            </View>
                                            {ex.feeder && (
                                                <Text style={styles.planFeeder}>⚡</Text>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            </TouchableOpacity>
                        ))}

                        {/* PE por semana */}
                        <Text style={styles.planSectionTitle}>INTENSIDADE POR SEMANA</Text>
                        <View style={styles.peTable}>
                            {Array.from({ length: 8 }).map((_, wi) => {
                                const weekNum = wi + 1;
                                const pe = PE_SCHEDULE[weekNum];
                                const isCurrent = weekNum === currentWeek;
                                return (
                                    <View key={weekNum}
                                        style={[styles.peRow, isCurrent && { backgroundColor: pe.color + '22' }]}
                                    >
                                        <View style={styles.peWeekNum}>
                                            <Text style={styles.peWeekNumText}>S{weekNum}</Text>
                                        </View>
                                        <View style={[styles.peBadge, { backgroundColor: pe.color }]}>
                                            <Text style={styles.peBadgeText}>{pe.label}</Text>
                                        </View>
                                        <Text style={styles.peDesc} numberOfLines={2}>{pe.description}</Text>
                                        {isCurrent && <Text style={styles.peCurrentTag}>← Agora</Text>}
                                    </View>
                                );
                            })}
                        </View>
                    </>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#0D0D1A' },
    header: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12,
    },
    backBtn: { padding: 4 },
    backText: { color: '#BB86FC', fontSize: 24 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

    // Tabs
    tabs: {
        flexDirection: 'row', marginHorizontal: 16, marginBottom: 4,
        backgroundColor: '#1A1A2E', borderRadius: 12,
        borderWidth: 1, borderColor: '#2A2A40',
    },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 11 },
    tabActive: { backgroundColor: '#BB86FC' },
    tabText: { color: '#888', fontSize: 13, fontWeight: '600' },
    tabTextActive: { color: '#fff' },

    scroll: { paddingHorizontal: 16, paddingTop: 12 },

    // ── Progresso ────────────────────────────────────────────────
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    statCard: {
        flex: 1, backgroundColor: '#1A1A2E', borderRadius: 12,
        padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2A2A40',
    },
    statValue: { color: '#BB86FC', fontSize: 28, fontWeight: 'bold' },
    statLabel: { color: '#888', fontSize: 11, marginTop: 2 },

    weekCard: {
        backgroundColor: '#1A1A2E', borderRadius: 14, padding: 14,
        marginBottom: 12, borderWidth: 1, borderColor: '#2A2A40',
    },
    weekCardActive: { borderColor: '#BB86FC', backgroundColor: '#BB86FC11' },
    weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    weekTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    weekPE: { fontSize: 11, marginTop: 2 },
    weekProgress: { borderRadius: 8, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 4 },
    weekProgressText: { fontSize: 13, fontWeight: 'bold' },
    daysRow: { flexDirection: 'row', gap: 6 },
    dayCell: {
        flex: 1, backgroundColor: '#0D0D1A', borderRadius: 8,
        paddingVertical: 8, alignItems: 'center',
        borderWidth: 1, borderColor: '#2A2A40',
    },
    dayCellToday: { borderColor: '#BB86FC', backgroundColor: '#BB86FC22' },
    dayCellDone: { backgroundColor: '#1A3A1A', borderColor: '#4CAF50' },
    dayCellRest: { backgroundColor: '#0A0A14', borderColor: '#1A1A2A' },
    dayCellTappable: { borderColor: '#444' },
    dayCellDoneIcon: { color: '#4CAF50', fontSize: 16, fontWeight: 'bold' },
    dayCellText: { fontSize: 14 },
    dayCellLabel: { color: '#666', fontSize: 9, marginTop: 2 },
    resetBtn: {
        margin: 8, borderRadius: 12, padding: 14,
        borderWidth: 1, borderColor: '#F44336',
        alignItems: 'center', backgroundColor: '#F4433611',
    },
    resetText: { color: '#F44336', fontSize: 14, fontWeight: '600' },
    startDateText: { color: '#555', fontSize: 12, textAlign: 'center', marginTop: 8 },

    // ── Planejamento ─────────────────────────────────────────────
    cycleCard: {
        backgroundColor: '#1A1A2E', borderRadius: 14, padding: 14,
        marginBottom: 20, borderWidth: 1, borderColor: '#BB86FC55',
    },
    cycleTitle: { color: '#fff', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
    cycleDesc: { color: '#888', fontSize: 12, marginBottom: 12 },
    cycleRow: { flexDirection: 'row', gap: 6 },
    cycleDot: {
        flex: 1, backgroundColor: '#0D0D1A', borderRadius: 10,
        borderWidth: 1.5, paddingVertical: 8, alignItems: 'center',
    },
    cycleDotRest: { borderColor: '#222', backgroundColor: '#0A0A12' },
    cycleDotIcon: { fontSize: 16 },
    cycleDotLabel: { fontSize: 9, fontWeight: 'bold', marginTop: 2 },

    planSectionTitle: {
        color: '#888', fontSize: 11, fontWeight: '700',
        letterSpacing: 1.5, marginBottom: 10, marginTop: 4,
    },
    planWorkoutCard: {
        backgroundColor: '#1A1A2E', borderRadius: 14,
        borderWidth: 1.5, marginBottom: 16, overflow: 'hidden',
    },
    planWorkoutHeader: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        padding: 14, paddingBottom: 10,
    },
    planWorkoutEmoji: { fontSize: 28 },
    planWorkoutInfo: { flex: 1 },
    planWorkoutTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    planWorkoutSub: { color: '#888', fontSize: 12 },
    planDayBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
    planDayBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    planExList: { borderTopWidth: 1, borderTopColor: '#2A2A40' },
    planExRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 14, paddingVertical: 9,
        borderBottomWidth: 1, borderBottomColor: '#1E1E30',
    },
    planExNum: {
        width: 22, height: 22, borderRadius: 11,
        borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    },
    planExNumText: { fontSize: 11, fontWeight: 'bold' },
    planExInfo: { flex: 1 },
    planExName: { color: '#ddd', fontSize: 13, fontWeight: '600' },
    planExDetail: { color: '#666', fontSize: 11, marginTop: 1 },
    planFeeder: { fontSize: 14 },

    peTable: {
        backgroundColor: '#1A1A2E', borderRadius: 14,
        borderWidth: 1, borderColor: '#2A2A40', overflow: 'hidden',
        marginBottom: 12,
    },
    peRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 12, paddingVertical: 10,
        borderBottomWidth: 1, borderBottomColor: '#1E1E30',
    },
    peWeekNum: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#0D0D1A', alignItems: 'center', justifyContent: 'center',
    },
    peWeekNumText: { color: '#aaa', fontSize: 11, fontWeight: 'bold' },
    peBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, minWidth: 40, alignItems: 'center' },
    peBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    peDesc: { flex: 1, color: '#aaa', fontSize: 11 },
    peCurrentTag: { color: '#BB86FC', fontSize: 10, fontWeight: 'bold' },
});
