import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
    Alert,
    StatusBar,
    Linking,
} from 'react-native';
import { WORKOUTS, PE_SCHEDULE, DAILY_INSTRUCTIONS } from '../data/workouts';
import { markWorkoutComplete, formatDateKey } from '../utils/storage';
import PEBadge from '../components/PEBadge';
import RestTimer from '../components/RestTimer';

const ClickableNotes = ({ notes, navigation }) => {
    if (!notes) return null;
    const parts = notes.split(/(feeder|bracing|aquecimento)/gi);
    return (
        <Text style={styles.exNotes}>
            💡 {parts.map((part, i) => {
                if (/^(feeder|bracing|aquecimento)$/i.test(part)) {
                    return (
                        <Text
                            key={i}
                            style={{ textDecorationLine: 'underline', color: '#BB86FC', fontWeight: 'bold' }}
                            onPress={() => navigation.navigate('Instructions')}
                        >
                            {part}
                        </Text>
                    );
                }
                return <Text key={i}>{part}</Text>;
            })}
        </Text>
    );
};

export default function WorkoutScreen({ route, navigation }) {
    const { dayId, week = 1 } = route.params;
    const workout = WORKOUTS[dayId];
    const pe = PE_SCHEDULE[week];

    const [completedSets, setCompletedSets] = useState({});
    const [timerVisible, setTimerVisible] = useState(false);
    const [timerSeconds, setTimerSeconds] = useState(90);
    const [finishedWorkout, setFinishedWorkout] = useState(false);

    const toggleSet = (exerciseId, setIndex, restSeconds) => {
        const key = `${exerciseId}-${setIndex}`;
        const alreadyDone = completedSets[key];
        setCompletedSets((prev) => ({ ...prev, [key]: !prev[key] }));
        // Auto-start rest timer only when marking as done
        if (!alreadyDone && restSeconds) {
            startTimer(restSeconds);
        }
    };

    const isSetDone = (exerciseId, setIndex) => {
        return !!completedSets[`${exerciseId}-${setIndex}`];
    };

    const getExerciseProgress = (exerciseId, sets) => {
        return Array.from({ length: sets }).filter((_, i) => isSetDone(exerciseId, i)).length;
    };

    const startTimer = (seconds) => {
        setTimerSeconds(seconds);
        setTimerVisible(true);
    };

    const hasAnySetDone = Object.values(completedSets).some(Boolean);

    const handleGoBack = () => {
        navigation.goBack();
    };

    const finishWorkout = async () => {
        await markWorkoutComplete(formatDateKey(), dayId);
        setFinishedWorkout(true);
        Alert.alert(
            '🎉 Treino Concluído!',
            `Parabéns! Dia ${dayId} finalizado.\n\nNão esqueça: 20 min de cardio pós-treino!`,
            [{ text: 'Fechar', onPress: () => navigation.goBack() }]
        );
    };

    if (!workout) {
        return (
            <View style={styles.container}>
                <Text style={{ color: '#fff' }}>Treino não encontrado</Text>
            </View>
        );
    }

    const totalSets = workout.exercises.reduce((acc, ex) => acc + ex.sets, 0);
    const doneSets = Object.values(completedSets).filter(Boolean).length;
    const progress = doneSets / totalSets;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: workout.color }]}>
                <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>{workout.emoji} {workout.title}</Text>
                    <Text style={styles.headerSub}>{workout.subtitle}</Text>
                </View>
                <View style={[styles.dayTag, { backgroundColor: workout.color }]}>
                    <Text style={styles.dayTagText}>DIA {dayId}</Text>
                </View>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: workout.color }]} />
            </View>
            <Text style={styles.progressText}>{doneSets}/{totalSets} séries concluídas</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* PE Badge */}
                <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                    <PEBadge level={pe?.label} description={pe?.description} color={pe?.color} />
                </View>

                {/* Instruções pré-treino */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Antes de Começar</Text>
                    {DAILY_INSTRUCTIONS.preworkout.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.instructionRow}
                            onPress={() => navigation.navigate('Instructions')}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.instrIcon}>{item.icon}</Text>
                            <View>
                                <Text style={styles.instrTitle}>{item.title}</Text>
                                <Text style={styles.instrDesc}>{item.description}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Exercícios */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Exercícios</Text>
                    {workout.exercises.map((exercise, exIndex) => (
                        <View key={exercise.id} style={styles.exerciseCard}>
                            {/* Header do exercício */}
                            <View style={styles.exHeader}>
                                <View style={styles.exNumberBadge}>
                                    <Text style={styles.exNumber}>{exIndex + 1}</Text>
                                </View>
                                <View style={styles.exInfo}>
                                    <Text style={styles.exName}>{exercise.name}</Text>
                                    <Text style={styles.exMuscle}>{exercise.muscle}</Text>
                                </View>
                                {exercise.feeder && (
                                    <TouchableOpacity
                                        style={styles.feederBadge}
                                        onPress={() => navigation.navigate('Instructions')}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={styles.feederText}>⚡ Feeder</Text>
                                    </TouchableOpacity>
                                )}
                                {exercise.videoUrl && (
                                    <TouchableOpacity
                                        style={styles.videoBadge}
                                        onPress={() => Linking.openURL(exercise.videoUrl)}
                                    >
                                        <Text style={styles.videoText}>▶ Demo</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Parâmetros */}
                            <View style={styles.exParams}>
                                <View style={styles.paramBox}>
                                    <Text style={styles.paramLabel}>Séries</Text>
                                    <Text style={styles.paramValue}>{exercise.sets}</Text>
                                </View>
                                <View style={styles.paramBox}>
                                    <Text style={styles.paramLabel}>Reps</Text>
                                    <Text style={styles.paramValue}>{exercise.reps}</Text>
                                </View>
                                <View style={styles.paramBox}>
                                    <Text style={styles.paramLabel}>Cadência</Text>
                                    <Text style={styles.paramValue}>{exercise.cadence}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.paramBox}
                                    onPress={() => startTimer(exercise.rest)}
                                >
                                    <Text style={styles.paramLabel}>Descanso</Text>
                                    <Text style={[styles.paramValue, { color: '#BB86FC' }]}>
                                        {exercise.rest}s ▶
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* Notas */}
                            <ClickableNotes notes={exercise.notes} navigation={navigation} />

                            {/* Séries checkboxes */}
                            <View style={styles.setsRow}>
                                {Array.from({ length: exercise.sets }).map((_, si) => (
                                    <TouchableOpacity
                                        key={si}
                                        style={[
                                            styles.setBox,
                                            isSetDone(exercise.id, si) && { backgroundColor: workout.color, borderColor: workout.color },
                                        ]}
                                        onPress={() => toggleSet(exercise.id, si, exercise.rest)}
                                    >
                                        <Text style={styles.setBoxText}>
                                            {isSetDone(exercise.id, si) ? '✓' : si + 1}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                                <TouchableOpacity
                                    style={styles.timerMiniBtn}
                                    onPress={() => startTimer(exercise.rest)}
                                >
                                    <Text style={styles.timerMiniText}>⏱ {exercise.rest}s</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Progress do exercício */}
                            <Text style={styles.exProgress}>
                                {getExerciseProgress(exercise.id, exercise.sets)}/{exercise.sets} séries
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Botão finalizar */}
                <TouchableOpacity
                    style={[styles.finishBtn, finishedWorkout && styles.finishBtnDone]}
                    onPress={finishWorkout}
                    disabled={finishedWorkout}
                >
                    <Text style={styles.finishBtnText}>
                        {finishedWorkout ? '✅ Treino Concluído!' : '🏁 Finalizar Treino'}
                    </Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Rest Timer Modal */}
            <Modal visible={timerVisible} transparent animationType="slide">
                <View style={styles.timerModal}>
                    <View style={styles.timerModalCard}>
                        <Text style={styles.timerModalTitle}>⏱ Timer de Descanso</Text>
                        <RestTimer
                            seconds={timerSeconds}
                            onFinish={() => setTimerVisible(false)}
                            onDismiss={() => setTimerVisible(false)}
                        />
                        {/* Opções rápidas */}
                        <View style={styles.timerOptions}>
                            {[45, 60, 90, 120].map((s) => (
                                <TouchableOpacity
                                    key={s}
                                    style={[styles.timerOpt, timerSeconds === s && styles.timerOptActive]}
                                    onPress={() => { setTimerSeconds(s); setTimerVisible(false); setTimeout(() => setTimerVisible(true), 100); }}
                                >
                                    <Text style={styles.timerOptText}>{s}s</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D1A' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
        borderBottomWidth: 2,
        gap: 10,
    },
    backBtn: { padding: 4 },
    backText: { color: '#BB86FC', fontSize: 24 },
    headerInfo: { flex: 1 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    headerSub: { color: '#aaa', fontSize: 12 },
    dayTag: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
    dayTagText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    progressBar: { height: 4, backgroundColor: '#1E1E2E', marginTop: 2 },
    progressFill: { height: 4, borderRadius: 2 },
    progressText: { color: '#888', fontSize: 12, textAlign: 'center', paddingVertical: 4 },
    section: { paddingHorizontal: 16, marginTop: 16 },
    sectionTitle: {
        color: '#888', fontSize: 11, fontWeight: '700',
        letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 10,
    },
    instructionRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#1A1A2E', borderRadius: 10, padding: 10,
        marginBottom: 6, borderWidth: 1, borderColor: '#2A2A40',
    },
    instrIcon: { fontSize: 20 },
    instrTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
    instrDesc: { color: '#888', fontSize: 11 },
    exerciseCard: {
        backgroundColor: '#1A1A2E', borderRadius: 14, padding: 14,
        marginBottom: 12, borderWidth: 1, borderColor: '#2A2A40',
    },
    exHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    exNumberBadge: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#BB86FC33', borderWidth: 1, borderColor: '#BB86FC',
        alignItems: 'center', justifyContent: 'center',
    },
    exNumber: { color: '#BB86FC', fontSize: 12, fontWeight: 'bold' },
    exInfo: { flex: 1 },
    exName: { color: '#fff', fontSize: 15, fontWeight: '700' },
    exMuscle: { color: '#888', fontSize: 12 },
    feederBadge: {
        backgroundColor: '#FF980033', borderRadius: 6,
        paddingHorizontal: 8, paddingVertical: 3,
        borderWidth: 1, borderColor: '#FF9800',
    },
    feederText: { color: '#FF9800', fontSize: 10, fontWeight: '600' },
    videoBadge: {
        backgroundColor: '#CF6679', borderRadius: 6,
        paddingHorizontal: 8, paddingVertical: 3,
    },
    videoText: { color: '#fff', fontSize: 10, fontWeight: '700' },
    exParams: {
        flexDirection: 'row', gap: 8, marginBottom: 10,
    },
    paramBox: {
        flex: 1, backgroundColor: '#0D0D1A',
        borderRadius: 8, padding: 8, alignItems: 'center',
        borderWidth: 1, borderColor: '#2A2A40',
    },
    paramLabel: { color: '#666', fontSize: 10, marginBottom: 2 },
    paramValue: { color: '#fff', fontSize: 13, fontWeight: '700' },
    exNotes: { color: '#aaa', fontSize: 12, backgroundColor: '#0D0D1A', padding: 8, borderRadius: 8, marginBottom: 10 },
    setsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
    setBox: {
        width: 36, height: 36, borderRadius: 8,
        borderWidth: 2, borderColor: '#333',
        alignItems: 'center', justifyContent: 'center',
    },
    setBoxText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    timerMiniBtn: {
        backgroundColor: '#BB86FC22', borderRadius: 8, borderWidth: 1,
        borderColor: '#BB86FC', paddingHorizontal: 10, paddingVertical: 6,
    },
    timerMiniText: { color: '#BB86FC', fontSize: 11, fontWeight: '600' },
    exProgress: { color: '#666', fontSize: 11, marginTop: 8, textAlign: 'right' },
    finishBtn: {
        margin: 16, borderRadius: 14, padding: 18,
        backgroundColor: '#BB86FC', alignItems: 'center',
    },
    finishBtnDone: { backgroundColor: '#2A5A2A' },
    finishBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    timerModal: {
        flex: 1, backgroundColor: '#000000BB',
        justifyContent: 'flex-end',
    },
    timerModalCard: {
        backgroundColor: '#1A1A2E', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        padding: 24, paddingBottom: 40,
        borderTopWidth: 2, borderColor: '#BB86FC',
    },
    timerModalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
    timerOptions: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginTop: 16 },
    timerOpt: {
        paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10,
        backgroundColor: '#2A2A3E', borderWidth: 1, borderColor: '#444',
    },
    timerOptActive: { backgroundColor: '#BB86FC33', borderColor: '#BB86FC' },
    timerOptText: { color: '#ddd', fontSize: 14, fontWeight: '600' },
});
