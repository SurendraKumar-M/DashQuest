import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface PauseOverlayProps {
  visible: boolean;
  onResume: () => void;
  onHome: () => void;
}

export function PauseOverlay({ visible, onResume, onHome }: PauseOverlayProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    if (visible) {
      opacity.value = 0;
      scale.value = 0.96;
      opacity.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.cubic) });
      scale.value = withDelay(
        40,
        withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }),
      );
    } else {
      opacity.value = 0;
      scale.value = 0.96;
    }
  }, [visible, opacity, scale]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[styles.backdrop, backdropStyle]}
      testID="pause-overlay"
      accessibilityLabel="pause-overlay"
    >
      <Animated.View style={[styles.card, cardStyle]}>
        <Text style={styles.title} testID="pause-title" accessibilityLabel="phase:PAUSED">
          GAME PAUSED
        </Text>
        <Text style={styles.subtitle}>YOUR RUN IS WAITING</Text>

        <Pressable
          style={styles.primaryButton}
          onPress={onResume}
          testID="pause-resume-button"
          accessibilityRole="button"
          accessibilityLabel="pause-resume-button"
        >
          <Text style={styles.primaryButtonText}>RESUME</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={onHome}
          testID="pause-home-button"
          accessibilityRole="button"
          accessibilityLabel="pause-home-button"
        >
          <Text style={styles.secondaryButtonText}>HOME</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(18, 18, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 40,
    elevation: 40,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#121212',
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(29, 185, 84, 0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    color: '#1DB954',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 6,
    marginBottom: 28,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#1DB954',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonText: {
    color: '#08130B',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(29, 185, 84, 0.55)',
  },
  secondaryButtonText: {
    color: '#1DB954',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});
