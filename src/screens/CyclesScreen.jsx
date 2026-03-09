import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
} from 'react-native';
import { CYCLES } from '../data/cycles';

const LEVELS = ['Iniciante', 'Intermediário', 'Avançado'];

const LEVEL_CONFIG = {
    Iniciante: { emoji: '🌱', color: '#03DAC6' },
    Intermediário: { emoji: '⚡', color: '#BB86FC' },
    Avançado: { emoji: '⚡⚡', color: '#FF6B6B' },
};

export default function CyclesScreen({ navigation }) {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Voltar</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>💊 Ciclos</Text>
            </View>

            <Text style={styles.subtitle}>
                Guia informativo do básico ao avançado. Sempre consulte um médico especialista.
            </Text>

            {LEVELS.map((level) => {
                const config = LEVEL_CONFIG[level];
                const cycles = CYCLES.filter((c) => c.level === level);
                return (
                    <View key={level} style={styles.levelSection}>
                        {/* Cabeçalho do nível */}
                        <View style={[styles.levelHeader, { borderColor: config.color + '55' }]}>
                            <Text style={styles.levelEmoji}>{config.emoji}</Text>
                            <Text style={[styles.levelTitle, { color: config.color }]}>{level}</Text>
                            <Text style={styles.levelCount}>{cycles.length} ciclos</Text>
                        </View>

                        {/* Cards */}
                        {cycles.map((cycle) => (
                            <TouchableOpacity
                                key={cycle.id}
                                style={[styles.cycleCard, { borderColor: cycle.color + '88' }]}
                                onPress={() => navigation.navigate('CycleDetail', { cycleId: cycle.id })}
                                activeOpacity={0.85}
                            >
                                <View style={styles.cardRow}>
                                    <Text style={styles.cycleEmoji}>{cycle.emoji}</Text>
                                    <View style={styles.cardInfo}>
                                        <Text style={styles.cycleNumber}>CICLO {cycle.number}</Text>
                                        <Text style={styles.cycleTitle}>{cycle.title}</Text>
                                        <Text style={styles.cycleSummary} numberOfLines={2}>
                                            {cycle.summary}
                                        </Text>
                                    </View>
                                    <Text style={[styles.arrow, { color: cycle.color }]}>→</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                );
            })}

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0D0D1A',
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 20,
        paddingBottom: 8,
        gap: 12,
    },
    backBtn: {
        paddingVertical: 6,
        paddingRight: 12,
    },
    backText: {
        color: '#BB86FC',
        fontSize: 15,
        fontWeight: '600',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
    },
    subtitle: {
        color: '#888',
        fontSize: 13,
        marginBottom: 24,
        lineHeight: 18,
    },
    levelSection: {
        marginBottom: 28,
    },
    levelHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderBottomWidth: 1,
        paddingBottom: 10,
        marginBottom: 12,
    },
    levelEmoji: { fontSize: 20 },
    levelTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        flex: 1,
    },
    levelCount: {
        color: '#555',
        fontSize: 12,
    },
    cycleCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    cycleEmoji: {
        fontSize: 30,
    },
    cardInfo: {
        flex: 1,
    },
    cycleNumber: {
        color: '#666',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    cycleTitle: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    cycleSummary: {
        color: '#888',
        fontSize: 12,
        lineHeight: 17,
    },
    arrow: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
