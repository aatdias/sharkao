import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity,
} from 'react-native';
import { DAILY_INSTRUCTIONS } from '../data/workouts';

const CADENCE_INFO = {
    title: 'Cadência Padrão: 2:2',
    description: '2 segundos para subir (concêntrico) + 2 segundos para descer (excêntrico)',
};

const REST_INFO = [
    { reps: '8-10 repetições', rest: '90 a 120 segundos' },
    { reps: 'Acima de 15 repetições', rest: '45 a 60 segundos' },
];

const PE_INFO = [
    { level: 'PE4', weeks: 'Semanas 1 e 5', desc: 'Para na iminência de falha na próxima repetição COMPLETA.', color: '#4CAF50' },
    { level: 'PE5', weeks: 'Semanas 2 e 6', desc: 'Para quando não consegue mais nem repetições PARCIAIS.', color: '#FF9800' },
    { level: 'PE6', weeks: 'Semana 3 e 7', desc: 'Máxima intensidade — vai além dos seus limites atuais.', color: '#F44336' },
    { level: 'PE7', weeks: 'Semanas 4 e 8', desc: 'Além dos limites com ajuda de parceiro (forced reps).', color: '#9C27B0' },
];

export default function InstructionsScreen({ navigation }) {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>📋 Instruções do Programa</Text>
            </View>

            {/* Instruções Obrigatórias */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Instruções Obrigatórias</Text>

                <View style={styles.card}>
                    <Text style={styles.cardIcon}>🔥</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>Aquecimento</Text>
                        <Text style={styles.cardDesc}>
                            Realize 2 séries de 15-20 repetições com carga leve no{' '}
                            <Text style={styles.highlight}>PRIMEIRO exercício do dia</Text> antes de iniciar o treino.
                        </Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardIcon}>⚡</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>Feeder Sets</Text>
                        <Text style={styles.cardDesc}>
                            Antes de <Text style={styles.highlight}>CADA exercício</Text>, faça 1 a 3 séries preparatórias
                            com <Text style={styles.highlight}>70-80% da carga</Text> de trabalho. Não chegue à falha nestes sets.
                        </Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardIcon}>🫁</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>Bracing</Text>
                        <Text style={styles.cardDesc}>
                            Realize <Text style={styles.highlight}>5 séries de 30 segundos</Text> de ativação abdominal
                            (bracing) antes de iniciar o treino. Expire o ar e trave o core.
                        </Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardIcon}>💨</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>Vacuum</Text>
                        <Text style={styles.cardDesc}>
                            Pratique o vacuum por <Text style={styles.highlight}>5 minutos em jejum</Text>, todos os dias.
                            Expire o ar completamente e contraia o abdômen para dentro.
                        </Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardIcon}>🏃</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>Cardio</Text>
                        <Text style={styles.cardDesc}>
                            • <Text style={styles.highlight}>20 minutos</Text> pós-treino em dias de treino{'\n'}
                            • <Text style={styles.highlight}>30 minutos</Text> nos dias de descanso
                        </Text>
                    </View>
                </View>
            </View>

            {/* Cadência e Descanso */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Cadência e Descanso</Text>

                <View style={[styles.card, styles.highlightCard]}>
                    <Text style={styles.cardIcon}>🎯</Text>
                    <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>{CADENCE_INFO.title}</Text>
                        <Text style={styles.cardDesc}>{CADENCE_INFO.description}</Text>
                    </View>
                </View>

                {REST_INFO.map((item, i) => (
                    <View key={i} style={styles.restRow}>
                        <View style={styles.restRepsBox}>
                            <Text style={styles.restReps}>{item.reps}</Text>
                        </View>
                        <Text style={styles.restArrow}>→</Text>
                        <View style={styles.restTimeBox}>
                            <Text style={styles.restTime}>{item.rest}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* PE */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Percepção de Esforço (PE)</Text>
                <Text style={styles.peIntro}>
                    O PE dita a intensidade do treino. Evolui a cada quinzena para promover sobrecarga progressiva:
                </Text>
                {PE_INFO.map((pe) => (
                    <View key={pe.level} style={[styles.peCard, { borderColor: pe.color }]}>
                        <View style={[styles.peBadge, { backgroundColor: pe.color }]}>
                            <Text style={styles.peBadgeText}>{pe.level}</Text>
                        </View>
                        <View style={styles.peInfo}>
                            <Text style={[styles.peWeeks, { color: pe.color }]}>{pe.weeks}</Text>
                            <Text style={styles.peDesc}>{pe.desc}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Estrutura do programa */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Estrutura Semanal</Text>
                <Text style={{ color: '#aaa', marginBottom: 12, fontSize: 13 }}>
                    Ciclo de 7 dias: 3 dias treino → 1 descanso → 2 treino → 1 descanso
                </Text>
                {[
                    { day: 'Dia 01', label: '🦵 Pernas A — Quadríceps e Panturrilhas' },
                    { day: 'Dia 02', label: '💪 Peitoral, Tríceps e Abdome' },
                    { day: 'Dia 03', label: '🏋️ Dorsais e Bíceps' },
                    { day: 'REST', label: '😴 Descanso' },
                    { day: 'Dia 04', label: '🍑 Pernas B — Posteriores e Glúteos' },
                    { day: 'Dia 05', label: '🏔️ Ombros, Trapézio e Antebraço' },
                    { day: 'REST', label: '😴 Descanso' },
                ].map((item, i) => (
                    <View key={i} style={[styles.dayRow, item.day === 'REST' && styles.dayRowRest]}>
                        <View style={[styles.dayTag, item.day === 'REST' && styles.dayTagRest]}>
                            <Text style={styles.dayTagText}>{item.day}</Text>
                        </View>
                        <Text style={styles.dayLabel}>{item.label}</Text>
                    </View>
                ))}
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D0D1A', paddingHorizontal: 16 },
    header: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingTop: 16, paddingBottom: 12,
    },
    backBtn: { padding: 4 },
    backText: { color: '#BB86FC', fontSize: 24 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    section: { marginTop: 20 },
    sectionTitle: {
        color: '#888', fontSize: 11, fontWeight: '700',
        letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12,
    },
    card: {
        backgroundColor: '#1A1A2E', borderRadius: 14, padding: 14,
        flexDirection: 'row', alignItems: 'flex-start', gap: 12,
        marginBottom: 10, borderWidth: 1, borderColor: '#2A2A40',
    },
    highlightCard: { borderColor: '#BB86FC', backgroundColor: '#BB86FC11' },
    cardIcon: { fontSize: 22, marginTop: 2 },
    cardContent: { flex: 1 },
    cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 4 },
    cardDesc: { color: '#aaa', fontSize: 13, lineHeight: 20 },
    highlight: { color: '#BB86FC', fontWeight: '700' },
    restRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8,
    },
    restRepsBox: {
        flex: 1, backgroundColor: '#1A1A2E', borderRadius: 10, padding: 10,
        borderWidth: 1, borderColor: '#2A2A40',
    },
    restReps: { color: '#fff', fontSize: 13, fontWeight: '600' },
    restArrow: { color: '#BB86FC', fontSize: 18, fontWeight: 'bold' },
    restTimeBox: {
        flex: 1, backgroundColor: '#BB86FC22', borderRadius: 10, padding: 10,
        borderWidth: 1, borderColor: '#BB86FC',
    },
    restTime: { color: '#BB86FC', fontSize: 13, fontWeight: '600' },
    peIntro: { color: '#aaa', fontSize: 13, marginBottom: 12, lineHeight: 20 },
    peCard: {
        backgroundColor: '#1A1A2E', borderRadius: 12, padding: 12,
        flexDirection: 'row', alignItems: 'center', gap: 12,
        marginBottom: 8, borderWidth: 1.5,
    },
    peBadge: {
        borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
        minWidth: 48, alignItems: 'center',
    },
    peBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    peInfo: { flex: 1 },
    peWeeks: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
    peDesc: { color: '#aaa', fontSize: 12, lineHeight: 18 },
    dayRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#1A1A2E', borderRadius: 10, padding: 10,
        marginBottom: 6, borderWidth: 1, borderColor: '#2A2A40',
    },
    dayRowRest: { backgroundColor: '#0F0F1A', borderColor: '#1A1A1A' },
    dayTag: {
        backgroundColor: '#BB86FC33', borderRadius: 6,
        paddingHorizontal: 8, paddingVertical: 4, minWidth: 48, alignItems: 'center',
        borderWidth: 1, borderColor: '#BB86FC55',
    },
    dayTagRest: { backgroundColor: '#333', borderColor: '#444' },
    dayTagText: { color: '#BB86FC', fontSize: 10, fontWeight: 'bold' },
    dayLabel: { color: '#ddd', fontSize: 13 },
});
