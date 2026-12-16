import React, { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, EmergencySheet, GradientBackground, Icon } from '../../components';
import { getEmergencyNumbers } from '../../constants/emergency';
import { ONBOARDING_SLIDES, type OnboardingSlide } from '../../constants/onboarding';
import { useSettingsStore } from '../../store/settingsStore';
import { useAppTheme } from '../../theme';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<OnboardingSlide>);

const SLIDE_BADGES: Record<string, string> = {
  sos: 'Zero-delay SOS',
  location: 'Consent-only GPS',
  ai: 'Explainable AI',
};

function Dot({
  index,
  scrollX,
  width,
  onPress,
}: {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const style = useAnimatedStyle(() => {
    const input = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, input, [8, 28, 8], 'clamp'),
      opacity: interpolate(scrollX.value, input, [0.35, 1, 0.35], 'clamp'),
    };
  });
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Go to slide ${index + 1}`}>
      <Animated.View style={[styles.dot, { backgroundColor: colors.primary }, style]} />
    </Pressable>
  );
}

function Slide({ item, width }: { item: OnboardingSlide; width: number }) {
  const { colors, spacing, radii } = useAppTheme();
  const badge = SLIDE_BADGES[item.key];
  return (
    <View style={[styles.slide, { width, paddingHorizontal: spacing.xxl }]}>
      <View style={[styles.heroHalo, { backgroundColor: colors.primaryContainer }]}>
        <GradientBackground style={styles.hero} borderRadius={112}>
          <View style={[styles.heroInner, { backgroundColor: colors.background }]}>
            <Icon name={item.icon} size={80} color={colors.primary} />
          </View>
        </GradientBackground>
      </View>
      {badge ? (
        <View
          style={[
            styles.badgePill,
            { backgroundColor: colors.primaryContainer, borderRadius: radii.pill, marginTop: spacing.xxl },
          ]}>
          <Icon name="shield-check-outline" size={14} color={colors.primary} />
          <AppText variant="label" color={colors.primary} style={{ marginLeft: spacing.xs }}>
            {badge}
          </AppText>
        </View>
      ) : null}
      <AppText variant="h1" center style={{ marginTop: spacing.lg }}>
        {item.title}
      </AppText>
      <AppText variant="body" muted center style={{ marginTop: spacing.md, lineHeight: 23 }}>
        {item.body}
      </AppText>
    </View>
  );
}

export function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { colors, spacing, radii } = useAppTheme();
  const completeOnboarding = useSettingsStore(s => s.completeOnboarding);
  const countryCode = useSettingsStore(s => s.countryCode);
  const emergency = getEmergencyNumbers(countryCode);
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler(e => {
    scrollX.value = e.contentOffset.x;
  });

  const next = () => {
    if (isLast) {
      completeOnboarding();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} testID="onboarding-screen">
      <View style={[styles.topRow, { paddingHorizontal: spacing.xl }]}>
        <View style={[styles.stepPill, { backgroundColor: colors.backgroundAlt, borderRadius: radii.pill }]}>
          <AppText variant="label" color={colors.primary}>
            {index + 1} / {ONBOARDING_SLIDES.length}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Pressable
            onPress={() => setSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Emergency Call ${emergency.general}`}
            hitSlop={8}
            style={[styles.emergencyPill, { backgroundColor: colors.emergencyContainer, borderRadius: radii.pill }]}>
            <Icon name="alarm-light" size={14} color={colors.emergency} />
            <AppText variant="label" color={colors.emergency} style={{ marginLeft: 4 }}>
              SOS {emergency.general}
            </AppText>
          </Pressable>
          {!isLast ? (
            <Pressable
              onPress={() => completeOnboarding()}
              accessibilityRole="button"
              accessibilityLabel="Skip introduction"
              hitSlop={12}
              style={styles.skip}>
              <AppText variant="bodyStrong" muted>
                Skip
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>

      <AnimatedFlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={item => item.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => <Slide item={item} width={width} />}
      />

      <View style={{ paddingHorizontal: spacing.xxl, paddingBottom: spacing.xxl }}>
        <View style={[styles.dots, { marginBottom: spacing.xxl }]}>
          {ONBOARDING_SLIDES.map((s, i) => (
            <Dot
              key={s.key}
              index={i}
              scrollX={scrollX}
              width={width}
              onPress={() => listRef.current?.scrollToIndex({ index: i, animated: true })}
            />
          ))}
        </View>
        <Button
          testID="onboarding-next"
          label={isLast ? 'Get started' : 'Next'}
          icon={isLast ? 'shield-check' : 'arrow-right'}
          onPress={next}
        />
      </View>
      <EmergencySheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  topRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  stepPill: { paddingHorizontal: 12, paddingVertical: 6 },
  emergencyPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, minHeight: 36 },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroHalo: { width: 252, height: 252, borderRadius: 126, padding: 14, alignItems: 'center', justifyContent: 'center' },
  hero: { width: 224, height: 224, padding: 10 },
  heroInner: { flex: 1, borderRadius: 112, alignItems: 'center', justifyContent: 'center' },
  badgePill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 8, borderRadius: 4 },
});
