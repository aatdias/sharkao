import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Image,
    Linking,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WORKOUTS, PE_SCHEDULE, DAILY_INSTRUCTIONS } from '../data/workouts';
import { getCompletedWorkouts } from '../utils/storage';
import PEBadge from '../components/PEBadge';
import { signOut } from '../services/authService';

// ─── Gera ciclo de 8 semanas a partir de 5 dias de treino ───────────────────
function buildCycle8Weeks(days) {
    const result = [];
    for (let w = 0; w < 8; w++) {
        result.push(
            { type: 'workout', day: days[0] },
            { type: 'workout', day: days[1] },
            { type: 'workout', day: days[2] },
            { type: 'rest',    day: null },
            { type: 'workout', day: days[3] },
            { type: 'workout', day: days[4] },
            { type: 'rest',    day: null },
        );
    }
    return result;
}

const CYCLE_BULKING1 = buildCycle8Weeks([1, 2, 3, 4, 5]);
const CYCLE_BULKING2 = buildCycle8Weeks([6, 7, 8, 9, 10]);
const CYCLE_CUTTING  = buildCycle8Weeks([11, 12, 13, 14, 15]);

const PROGRAMS = [
    {
        key: 'original',
        label: 'Bulking 1',
        emoji: '🏋️',
        color: '#BB86FC',
        description: 'Hipertrofia 8 Semanas',
        cycle: CYCLE_BULKING1,
        peSchedule: PE_SCHEDULE,
    },
    {
        key: 'bulk2',
        label: 'Bulking 2',
        emoji: '💪',
        color: '#1565C0',
        description: 'Volume Máximo 8 Semanas',
        cycle: CYCLE_BULKING2,
        peSchedule: PE_SCHEDULE,
    },
    {
        key: 'cutting',
        label: 'Cutting',
        emoji: '🔥',
        color: '#FF6F00',
        description: 'Definição 8 Semanas',
        cycle: CYCLE_CUTTING,
        peSchedule: PE_SCHEDULE,
    },
];

const getWorkoutDays = (cycle) => cycle.filter(d => d.type === 'workout');

export default function HomeScreen(props) {
    const { navigation, user } = props;
    const [completedWorkouts, setCompletedWorkouts] = useState({});
    const [selectedProgram, setSelectedProgram] = useState('original');
    const [dayIndexes, setDayIndexes] = useState({ original: 0, bulk2: 0, cutting: 0 });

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

    const handleLogout = async () => {
        try {
            await signOut();
            if (props.onLogout) props.onLogout();
        } catch (e) {
            console.error(e);
        }
    };

    const [expandedSection, setExpandedSection] = useState('treino');

    const toggleSection = (section) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    const program = PROGRAMS.find(p => p.key === selectedProgram) || PROGRAMS[0];
    const workoutDays = getWorkoutDays(program.cycle);
    const currentDayIndex = dayIndexes[selectedProgram] || 0;
    const todayCycleEntry = workoutDays[currentDayIndex];
    const todayWorkout = todayCycleEntry ? WORKOUTS[todayCycleEntry.day] : null;

    const totalDays = workoutDays.length; 
    const canPrev = currentDayIndex > 0;
    const canNext = currentDayIndex < totalDays - 1;

    const currentWeek   = Math.floor(currentDayIndex / 5) + 1;
    const dayInWeek     = (currentDayIndex % 5) + 1;
    const safeWeek      = Math.min(currentWeek, 8);
    const pe = program.peSchedule[safeWeek] || program.peSchedule[1];

    const ExpandableSection = ({ id, title, icon, subtitle, children }) => {
        const isExpanded = expandedSection === id;
        return (
            <View style={[styles.accordionSection, isExpanded && styles.accordionSectionExpanded]}>
                <TouchableOpacity 
                    style={styles.accordionHeader} 
                    onPress={() => toggleSection(id)}
                    activeOpacity={0.7}
                >
                    <View style={styles.accordionHeaderLeft}>
                        <View style={[styles.accordionIconContainer, { backgroundColor: isExpanded ? program.color : '#1A1A2E' }]}>
                            <FontAwesome5 name={icon} size={18} color={isExpanded ? '#0D0D1A' : program.color} />
                        </View>
                        <View style={styles.accordionHeaderTextContainer}>
                            <Text style={styles.accordionTitle}>{title}</Text>
                            <Text style={styles.accordionSubtitle}>{subtitle}</Text>
                        </View>
                    </View>
                    <FontAwesome5 
                        name={isExpanded ? 'chevron-up' : 'chevron-down'} 
                        size={14} 
                        color="#404050" 
                    />
                </TouchableOpacity>
                {isExpanded && (
                    <View style={styles.accordionContent}>
                        {children}
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header Compacto */}
                <View style={styles.topHeader}>
                    <View>
                        <Text style={[styles.brand, { color: program.color }]}>SHARKÃO CONSULTORIA</Text>
                        <Text style={styles.userEmail}>{user?.email || 'Bem-vinda, Guerreira'}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.miniLogout}>
                        <FontAwesome5 name="sign-out-alt" size={14} color="#FF4D4D" />
                    </TouchableOpacity>
                </View>

                {/* Banner de Destaque */}
                <View style={[styles.featuredBanner, { borderColor: program.color + '44' }]}>
                    <Image
                        source={require('../../assets/logo.png')}
                        style={[styles.featuredLogo, { borderColor: program.color }]}
                    />
                    <View style={styles.featuredInfo}>
                        <Text style={styles.featuredProgramName}>{program.label}</Text>
                        <View style={[styles.weekBadge, { backgroundColor: program.color + '33', borderColor: program.color }]}>
                            <Text style={[styles.weekBadgeText, { color: program.color }]}>SEMANA {safeWeek}/8</Text>
                        </View>
                    </View>
                </View>

                {/* Menu Expansível */}
                <View style={styles.menuContainer}>
                    
                    {/* SEÇÃO: TREINO */}
                    <ExpandableSection 
                        id="treino" 
                        title="Plano de Treino" 
                        icon="dumbbell" 
                        subtitle={`Semana ${safeWeek} • Dia ${dayInWeek}`}
                    >
                        {/* Seletor de Programa */}
                        <View style={styles.innerSection}>
                            <Text style={styles.innerSectionTitle}>ALTERAR PROGRAMA</Text>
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
                                    >
                                        <Text style={styles.programEmoji}>{p.emoji}</Text>
                                        <Text style={[styles.programLabel, selectedProgram === p.key && { color: p.color }]}>{p.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Navegador de dia */}
                        <View style={styles.innerSection}>
                            <View style={styles.dayNav}>
                                <TouchableOpacity
                                    style={[styles.dayNavBtn, !canPrev && styles.dayNavBtnDisabled]}
                                    onPress={() => changeDay(-1)}
                                    disabled={!canPrev}
                                >
                                    <FontAwesome5 name="chevron-left" size={16} color={canPrev ? program.color : '#444'} />
                                </TouchableOpacity>

                                <View style={[styles.dayNavCenter, { borderColor: program.color }]}>
                                    <Text style={[styles.dayNavLabel, { color: program.color }]}>D{dayInWeek}</Text>
                                    <Text style={styles.dayNavSub}>{todayWorkout?.title || 'Descanso'}</Text>
                                </View>

                                <TouchableOpacity
                                    style={[styles.dayNavBtn, !canNext && styles.dayNavBtnDisabled]}
                                    onPress={() => changeDay(1)}
                                    disabled={!canNext}
                                >
                                    <FontAwesome5 name="chevron-right" size={16} color={canNext ? program.color : '#444'} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Card do treino */}
                        {todayWorkout ? (
                            <TouchableOpacity
                                style={[styles.workoutCard, { borderColor: todayWorkout?.color || program.color }]}
                                onPress={() => navigation.navigate('Workout', { dayId: todayCycleEntry?.day, week: safeWeek })}
                            >
                                <Text style={styles.workoutEmoji}>{todayWorkout?.emoji}</Text>
                                <View style={styles.workoutInfo}>
                                    <Text style={styles.workoutTitle}>{todayWorkout?.title}</Text>
                                    <Text style={styles.workoutSubtitle}>{todayWorkout?.subtitle}</Text>
                                    <View style={styles.workoutMeta}>
                                        <FontAwesome5 name="clock" size={10} color="#888" />
                                        <Text style={styles.exerciseCount}> {todayWorkout?.exercises?.length} exercícios</Text>
                                    </View>
                                </View>
                                <View style={[styles.goBtn, { backgroundColor: program.color }]}>
                                    <FontAwesome5 name="play" size={12} color="#0D0D1A" />
                                </View>
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.restCard}>
                                <Text style={styles.restEmoji}>😴</Text>
                                <Text style={styles.restTitle}>Dia de Descanso</Text>
                                <Text style={styles.restSub}>Aproveite para recuperar os músculos</Text>
                            </View>
                        )}
                        
                        {/* Intensidade */}
                        <View style={{ marginTop: 15 }}>
                            <PEBadge level={pe?.label} description={pe?.description} color={pe?.color} />
                        </View>
                    </ExpandableSection>

                    {/* SEÇÃO: NUTRIÇÃO */}
                    <ExpandableSection 
                        id="dieta" 
                        title="Dieta & Nutrição" 
                        icon="utensils" 
                        subtitle="Seu plano alimentar atual"
                    >
                        <TouchableOpacity
                            style={[styles.actionCard, { borderColor: '#1565C0' }]}
                            onPress={() => navigation.navigate('Diet')}
                        >
                            <View style={styles.actionCardIcon}>
                                <Text style={{ fontSize: 24 }}>🥗</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.actionCardTitle}>Ver Minha Dieta</Text>
                                <Text style={styles.actionCardSub}>Plano alimentar focado em hipertrofia</Text>
                            </View>
                            <FontAwesome5 name="arrow-right" size={14} color="#1565C0" />
                        </TouchableOpacity>
                    </ExpandableSection>

                    {/* SEÇÃO: GUIAS E PROGRESSO */}
                    <ExpandableSection 
                        id="extras" 
                        title="Instruções & Evolução" 
                        icon="chart-line" 
                        subtitle="Histórico e orientações"
                    >
                        <View style={styles.rowCards}>
                            <TouchableOpacity
                                style={styles.miniActionCard}
                                onPress={() => navigation.navigate('Instructions')}
                            >
                                <FontAwesome5 name="info-circle" size={20} color="#00D2FF" style={{ marginBottom: 10 }} />
                                <Text style={styles.miniActionTitle}>Instruções</Text>
                                <Text style={styles.miniActionSub}>Como treinar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.miniActionCard}
                                onPress={() => navigation.navigate('Progress')}
                            >
                                <FontAwesome5 name="calendar-check" size={20} color="#BB86FC" style={{ marginBottom: 10 }} />
                                <Text style={styles.miniActionTitle}>Progresso</Text>
                                <Text style={styles.miniActionSub}>Meus logs</Text>
                            </TouchableOpacity>
                        </View>
                        
                        {/* Lembretes rápidos */}
                        <View style={styles.miniSection}>
                            <Text style={styles.innerSectionTitle}>DICAS DO SHARKÃO</Text>
                            {DAILY_INSTRUCTIONS.daily.slice(0, 2).map((item) => (
                                <View key={item.id} style={styles.miniReminder}>
                                    <Text style={{ fontSize: 16 }}>{item.icon}</Text>
                                    <Text style={styles.miniReminderText}>{item.title}</Text>
                                </View>
                            ))}
                        </View>
                    </ExpandableSection>

                    {/* SEÇÃO: PREMIUM */}
                    <ExpandableSection 
                        id="premium" 
                        title="Membro Premium" 
                        icon="crown" 
                        subtitle="Assinaturas e suporte"
                    >
                        <TouchableOpacity
                            style={[styles.premiumHero, { borderColor: '#FFD700' }]}
                            onPress={() => navigation.navigate('Plans')}
                        >
                            <View style={styles.premiumHeroInfo}>
                                <Text style={styles.premiumHeroTitle}>UPGRADE PARA PREMIUM</Text>
                                <Text style={styles.premiumHeroSub}>Suporte via WhatsApp e muito mais.</Text>
                            </View>
                            <FontAwesome5 name="arrow-right" size={16} color="#FFD700" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.whatsAppBtn}
                            onPress={() => Linking.openURL('https://wa.me/5562998031078')}
                        >
                            <FontAwesome5 name="whatsapp" size={18} color="#fff" />
                            <Text style={styles.whatsAppBtnText}>Suporte Direto</Text>
                        </TouchableOpacity>
                    </ExpandableSection>

                </View>

                <View style={styles.footerContainer}>
                    <Text style={styles.versionText}>SHARKÃO CONSULTORIA • V1.1.1</Text>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>

            {/* Suporte WhatsApp Floating Button */}
            <TouchableOpacity
                style={styles.fabWhatsApp}
                onPress={() => Linking.openURL('https://wa.me/5562998031078')}
                activeOpacity={0.8}
            >
                <FontAwesome5 name="whatsapp" size={32} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        paddingHorizontal: 16,
    },
    topHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 50,
        paddingBottom: 20,
    },
    brand: {
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 2,
    },
    userEmail: {
        color: '#606070',
        fontSize: 11,
        marginTop: 2,
    },
    miniLogout: {
        padding: 8,
        backgroundColor: '#1A1A2E',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    featuredBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A2E',
        borderRadius: 20,
        padding: 15,
        borderWidth: 1,
        marginBottom: 25,
    },
    featuredLogo: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
    },
    featuredInfo: {
        marginLeft: 15,
        flex: 1,
    },
    featuredProgramName: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    weekBadge: {
        alignSelf: 'flex-start',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderWidth: 1,
    },
    weekBadgeText: {
        fontSize: 10,
        fontWeight: '900',
    },
    menuContainer: {
        gap: 15,
    },
    accordionSection: {
        backgroundColor: '#1A1A2E',
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    accordionSectionExpanded: {
        borderColor: '#3A3A50',
    },
    accordionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    accordionHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    accordionIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    accordionHeaderTextContainer: {
        justifyContent: 'center',
    },
    accordionTitle: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    accordionSubtitle: {
        color: '#606070',
        fontSize: 11,
        marginTop: 2,
    },
    accordionContent: {
        padding: 16,
        paddingTop: 0,
        borderTopWidth: 1,
        borderColor: '#2A2A4033',
    },
    innerSection: {
        marginTop: 15,
        marginBottom: 15,
    },
    innerSectionTitle: {
        color: '#404050',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
        marginBottom: 12,
    },
    programRow: {
        flexDirection: 'row',
        gap: 8,
    },
    programCard: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        borderRadius: 12,
        padding: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    programEmoji: {
        fontSize: 18,
        marginBottom: 4,
    },
    programLabel: {
        color: '#606070',
        fontSize: 11,
        fontWeight: 'bold',
    },
    dayNav: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dayNavBtn: {
        width: 44,
        height: 60,
        backgroundColor: '#0D0D1A',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    dayNavBtnDisabled: {
        opacity: 0.3,
    },
    dayNavCenter: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
        borderWidth: 1,
    },
    dayNavLabel: {
        fontSize: 22,
        fontWeight: '900',
    },
    dayNavSub: {
        color: '#606070',
        fontSize: 11,
        marginTop: 2,
    },
    workoutCard: {
        backgroundColor: '#0D0D1A',
        borderRadius: 16,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        gap: 12,
    },
    workoutEmoji: {
        fontSize: 30,
    },
    workoutInfo: {
        flex: 1,
    },
    workoutTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    workoutSubtitle: {
        color: '#606070',
        fontSize: 12,
        marginTop: 2,
    },
    workoutMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
    },
    exerciseCount: {
        color: '#888',
        fontSize: 10,
    },
    goBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    restCard: {
        backgroundColor: '#0D0D1A',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    restEmoji: { fontSize: 30 },
    restTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 8 },
    restSub: { color: '#606070', fontSize: 12, marginTop: 4 },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0D0D1A',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        gap: 12,
    },
    actionCardIcon: {
        width: 48,
        height: 48,
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionCardTitle: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    actionCardSub: {
        color: '#606070',
        fontSize: 11,
        marginTop: 2,
    },
    rowCards: {
        flexDirection: 'row',
        gap: 10,
    },
    miniActionCard: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        borderRadius: 16,
        padding: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    miniActionTitle: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold',
    },
    miniActionSub: {
        color: '#606070',
        fontSize: 10,
        marginTop: 2,
    },
    miniReminder: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
        backgroundColor: '#0D0D1A',
        padding: 10,
        borderRadius: 10,
    },
    miniReminderText: {
        color: '#A0A0B0',
        fontSize: 12,
    },
    premiumHero: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        gap: 12,
        marginBottom: 12,
    },
    premiumHeroInfo: {
        flex: 1,
    },
    premiumHeroTitle: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '900',
    },
    premiumHeroSub: {
        color: '#A0A0B0',
        fontSize: 11,
        marginTop: 2,
    },
    whatsAppBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#25D366',
        borderRadius: 14,
        paddingVertical: 12,
        gap: 10,
    },
    whatsAppBtnText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    footerContainer: {
        marginTop: 30,
        alignItems: 'center',
    },
    versionText: {
        color: '#303040',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
    },
    fabWhatsApp: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#25D366',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
});
