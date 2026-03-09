import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Vibration,
} from 'react-native';

export default function RestTimer({ seconds = 90, onFinish, onDismiss }) {
    const [timeLeft, setTimeLeft] = useState(seconds);
    const [running, setRunning] = useState(true);
    const progress = useRef(new Animated.Value(1)).current;
    const intervalRef = useRef(null);

    useEffect(() => {
        Animated.timing(progress, {
            toValue: 0,
            duration: seconds * 1000,
            useNativeDriver: false,
        }).start();

        intervalRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current);
                    Vibration.vibrate([500, 200, 500]);
                    onFinish?.();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalRef.current);
    }, []);

    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m > 0 ? m + ':' : ''}${sec.toString().padStart(2, '0')}`;
    };

    const circumference = 220;
    const strokeDashoffset = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [circumference, 0],
    });

    return (
        <View style={styles.container}>
            <View style={styles.timerWrapper}>
                <View style={styles.circle}>
                    <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
                    <Text style={styles.label}>descanso</Text>
                </View>
            </View>

            <View style={styles.buttons}>
                <TouchableOpacity
                    style={styles.skipBtn}
                    onPress={() => {
                        clearInterval(intervalRef.current);
                        onDismiss?.();
                    }}
                >
                    <Text style={styles.skipText}>Pular ⏭</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        padding: 20,
    },
    timerWrapper: {
        marginVertical: 20,
    },
    circle: {
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 6,
        borderColor: '#BB86FC',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E1E2E',
    },
    timeText: {
        color: '#BB86FC',
        fontSize: 42,
        fontWeight: 'bold',
    },
    label: {
        color: '#888',
        fontSize: 12,
        marginTop: 2,
    },
    buttons: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 12,
    },
    skipBtn: {
        backgroundColor: '#2A2A3E',
        borderRadius: 12,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#444',
    },
    skipText: {
        color: '#BB86FC',
        fontSize: 15,
        fontWeight: '600',
    },
});
