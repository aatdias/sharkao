import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PEBadge({ level, description, color }) {
    return (
        <View style={[styles.container, { borderColor: color, backgroundColor: color + '22' }]}>
            <View style={[styles.badge, { backgroundColor: color }]}>
                <Text style={styles.level}>{level}</Text>
            </View>
            <Text style={styles.description} numberOfLines={2}>{description}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: 12,
        padding: 10,
        marginVertical: 8,
        gap: 10,
    },
    badge: {
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        minWidth: 50,
        alignItems: 'center',
    },
    level: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    description: {
        flex: 1,
        color: '#ddd',
        fontSize: 13,
        lineHeight: 18,
    },
});
