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

export default function CycleDetailScreen({ route, navigation }) {
    const { cycleId } = route.params;
    const cycle = CYCLES.find((c) => c.id === cycleId);

    if (!cycle) return null;

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Voltar</Text>
                </TouchableOpacity>
            </View>

            {/* Hero */}
            <View style={[styles.hero, { borderColor: cycle.color }]}>
                <Text style={styles.heroEmoji}>{cycle.emoji}</Text>
                <View style={[styles.levelBadge, { backgroundColor: cycle.badgeColor + '33', borderColor: cycle.badgeColor }]}>
                    <Text style={[styles.levelBadgeText, { color: cycle.badgeColor }]}>{cycle.badge}</Text>
                </View>
                <Text style={styles.heroNumber}>CICLO {cycle.number}</Text>
                <Text style={styles.heroTitle}>{cycle.title}</Text>
                <Text style={styles.heroSummary}>{cycle.summary}</Text>
            </View>

            {/* Seções */}
            {cycle.sections.map((section) => (
                <View key={section.id} style={[styles.sectionCard, section.id === 'warning' ? styles.warningCard : {}]}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionIcon}>{section.icon}</Text>
                        <Text style={[styles.sectionTitle, section.id === 'warning' ? styles.warningTitle : {}]}>
                            {section.title}
                        </Text>
                    </View>
                    <Text style={[styles.sectionContent, section.id === 'warning' ? styles.warningContent : {}]}>
                        {section.content}
                    </Text>
                </View>
            ))}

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
        paddingTop: 20,
        paddingBottom: 8,
    },
    backBtn: {
        paddingVertical: 6,
    },
    backText: {
        color: '#BB86FC',
        fontSize: 15,
        fontWeight: '600',
    },
    hero: {
        backgroundColor: '#1A1A2E',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
    },
    heroEmoji: {
        fontSize: 56,
        marginBottom: 12,
    },
    levelBadge: {
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderWidth: 1,
        marginBottom: 12,
    },
    levelBadgeText: {
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1.5,
    },
    heroNumber: {
        color: '#888',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    heroSummary: {
        color: '#aaa',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
    },
    sectionCard: {
        backgroundColor: '#1A1A2E',
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2A2A40',
    },
    warningCard: {
        backgroundColor: '#2A1A1A',
        borderColor: '#FF6B6B44',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },
    sectionIcon: {
        fontSize: 22,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    warningTitle: {
        color: '#FF6B6B',
    },
    sectionContent: {
        color: '#bbb',
        fontSize: 14,
        lineHeight: 22,
    },
    warningContent: {
        color: '#FF9999',
    },
});
