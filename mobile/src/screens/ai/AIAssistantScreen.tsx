import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import {
  AppText,
  Banner,
  Button,
  Card,
  EmergencySheet,
  Icon,
  Screen,
  TextField,
} from '../../components';
import { RiskCard } from '../../components/RiskCard';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useAIStore } from '../../store/useAIStore';
import { useAppTheme } from '../../theme';

const STARTERS = [
  'Someone is following me',
  'Tips for walking alone at night',
  'How do I share live location safely?',
];

export function AIAssistantScreen() {
  const { colors, spacing, radii } = useAppTheme();
  const sessionKind = useAuthStore(s => s.sessionKind);
  const countryCode = useSettingsStore(s => s.countryCode);
  const {
    latestRiskAssessment,
    chatMessages,
    voiceSOSEnabled,
    riskLoading,
    chatLoading,
    error,
    assessCurrentRisk,
    sendMessage,
    setVoiceSOSEnabled,
  } = useAIStore();

  const [input, setInput] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleSend = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg) return;
    if (!text) setInput('');
    await sendMessage(msg, countryCode);
  };

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <AppText variant="h1" style={{ marginTop: spacing.lg }}>
        Safety Assistant
      </AppText>

      <View style={{ marginTop: spacing.md }}>
        <Banner
          tone="warning"
          title="AI guidance only"
          message="In immediate danger, use Emergency SOS. AI never replaces emergency services."
        />
      </View>

      <Button
        variant="danger"
        icon="alarm-light"
        label="Open Emergency SOS"
        onPress={() => setSheetOpen(true)}
        style={{ marginTop: spacing.md }}
      />

      <View style={{ marginTop: spacing.lg }}>
        <RiskCard
          assessment={latestRiskAssessment}
          loading={riskLoading}
          disabled={sessionKind !== 'authenticated'}
          onRefresh={() => void assessCurrentRisk({ isSolo: true })}
        />
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <View style={styles.voiceRow}>
          <Icon
            name={voiceSOSEnabled ? 'microphone' : 'microphone-off'}
            size={22}
            color={voiceSOSEnabled ? colors.primary : colors.textMuted}
          />
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <AppText variant="bodyStrong">Opt-in Voice SOS trigger</AppText>
            <AppText variant="caption" muted>
              {voiceSOSEnabled
                ? 'Active listening indicator enabled (never silent).'
                : 'Disabled by default until you opt in.'}
            </AppText>
          </View>
          <Switch
            value={voiceSOSEnabled}
            onValueChange={setVoiceSOSEnabled}
            trackColor={{ true: colors.primary }}
          />
        </View>
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
        Ask for safety advice
      </AppText>
      <View style={[styles.starters, { gap: spacing.xs, marginBottom: spacing.md }]}>
        {STARTERS.map(s => (
          <Pressable
            key={s}
            disabled={sessionKind !== 'authenticated' || chatLoading}
            onPress={() => void handleSend(s)}
            style={[
              styles.starterChip,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.pill },
            ]}>
            <AppText variant="caption" color={colors.primary}>
              {s}
            </AppText>
          </Pressable>
        ))}
      </View>

      {error ? (
        <View style={{ marginBottom: spacing.md }}>
          <Banner tone="error" message={error} />
        </View>
      ) : null}

      {chatMessages.map(m => (
        <Card
          key={m.id}
          tone={m.role === 'user' ? 'default' : 'tinted'}
          style={{
            marginBottom: spacing.sm,
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '90%',
          }}>
          <AppText variant="label" color={m.role === 'user' ? colors.primary : colors.secondary}>
            {m.role === 'user' ? 'YOU' : 'AI GUARDIAN'}
          </AppText>
          <AppText variant="body" style={{ marginTop: 4 }}>
            {m.content}
          </AppText>
          {m.suggestSos ? (
            <Button
              variant="danger"
              icon="phone"
              label="Call Emergency Now"
              onPress={() => setSheetOpen(true)}
              style={{ marginTop: spacing.md }}
            />
          ) : null}
        </Card>
      ))}

      <Card style={{ marginTop: spacing.sm, marginBottom: spacing.xl }}>
        <TextField
          label="Message"
          placeholder="Ask a safety question..."
          value={input}
          onChangeText={setInput}
          editable={sessionKind === 'authenticated'}
        />
        <Button
          label="Send"
          icon="send"
          loading={chatLoading}
          disabled={sessionKind !== 'authenticated' || input.trim().length === 0}
          onPress={() => void handleSend()}
        />
      </Card>

      <EmergencySheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  voiceRow: { flexDirection: 'row', alignItems: 'center' },
  starters: { flexDirection: 'row', flexWrap: 'wrap' },
  starterChip: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
});
