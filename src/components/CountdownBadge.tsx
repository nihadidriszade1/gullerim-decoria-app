import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface CountdownBadgeProps {
  accentColor: string;
  initialSeconds?: number;
}

export function CountdownBadge({
  accentColor,
  initialSeconds = 4 * 3600 + 27 * 60 + 48,
}: CountdownBadgeProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(id);
  }, [initialSeconds]);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <View style={styles.row}>
      <View style={[styles.box, { backgroundColor: accentColor }]}>
        <Text style={styles.digit}>{hours}</Text>
      </View>
      <Text style={[styles.colon, { color: accentColor }]}>:</Text>
      <View style={[styles.box, { backgroundColor: accentColor }]}>
        <Text style={styles.digit}>{mins}</Text>
      </View>
      <Text style={[styles.colon, { color: accentColor }]}>:</Text>
      <View style={[styles.box, { backgroundColor: accentColor }]}>
        <Text style={styles.digit}>{secs}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  box: {
    minWidth: 26,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  digit: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  colon: {
    fontSize: 13,
    fontWeight: '900',
  },
});
