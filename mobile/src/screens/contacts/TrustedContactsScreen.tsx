import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AppText,
  Banner,
  Button,
  Card,
  FormTextField,
  Icon,
  Screen,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { useContactsStore } from '../../store/useContactsStore';
import { useAppTheme } from '../../theme';
import type { ContactRelationship, TrustedContact } from '../../types';
import { emailSchema, phoneSchema } from '../../utils/validation';

const RELATIONSHIPS: ContactRelationship[] = ['Family', 'Friend', 'Partner', 'Colleague', 'Other'];

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter contact name').max(60, 'Name is too long'),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .optional()
    .refine(v => !v || emailSchema.safeParse(v).success, 'Enter a valid email address'),
  relationship: z.enum(['Family', 'Friend', 'Partner', 'Colleague', 'Other']),
  priority: z.number().int().min(1).max(5),
  notifyBySms: z.boolean(),
  notifyByPush: z.boolean(),
});

type ContactForm = z.infer<typeof contactSchema>;

function AddEditContactModal({
  visible,
  editing,
  onClose,
  onSave,
}: {
  visible: boolean;
  editing: TrustedContact | null;
  onClose: () => void;
  onSave: (values: ContactForm) => Promise<void>;
}) {
  const { colors, spacing, radii } = useAppTheme();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      phone: '+91',
      email: '',
      relationship: 'Family',
      priority: 1,
      notifyBySms: true,
      notifyByPush: true,
    },
  });

  useEffect(() => {
    if (visible) {
      reset(
        editing
          ? {
              name: editing.name,
              phone: editing.phone,
              email: editing.email ?? '',
              relationship: editing.relationship,
              priority: editing.priority,
              notifyBySms: editing.notifyBySms,
              notifyByPush: editing.notifyByPush,
            }
          : {
              name: '',
              phone: '+91',
              email: '',
              relationship: 'Family',
              priority: 1,
              notifyBySms: true,
              notifyByPush: true,
            },
      );
    }
  }, [editing, reset, visible]);

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const submit = handleSubmit(async values => {
    setSubmitError(null);
    try {
      await onSave(values);
      onClose();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Could not save contact.');
    }
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={handleClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.surface,
            borderTopLeftRadius: radii.xl,
            borderTopRightRadius: radii.xl,
            padding: spacing.xl,
          },
        ]}>
        <View style={styles.sheetHeader}>
          <AppText variant="h2">{editing ? 'Edit contact' : 'Add trusted contact'}</AppText>
          <Pressable onPress={handleClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close">
            <Icon name="close" size={22} color={colors.textMuted} />
          </Pressable>
        </View>

        {submitError ? (
          <View style={{ marginBottom: spacing.md }}>
            <Banner tone="error" message={submitError} />
          </View>
        ) : null}

        <FormTextField control={control} name="name" label="Name" icon="account-outline" placeholder="Mom" />
        <FormTextField
          control={control}
          name="phone"
          label="Mobile number"
          icon="phone-outline"
          placeholder="+919876543210"
          keyboardType="phone-pad"
        />

        <AppText variant="label" muted style={{ marginBottom: spacing.xs }}>
          RELATIONSHIP
        </AppText>
        <Controller
          control={control}
          name="relationship"
          render={({ field: { value, onChange } }) => (
            <View style={[styles.chips, { gap: spacing.xs, marginBottom: spacing.lg }]}>
              {RELATIONSHIPS.map(r => {
                const active = value === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => onChange(r)}
                    style={[
                      styles.chip,
                      {
                        borderRadius: radii.pill,
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryContainer : colors.backgroundAlt,
                      },
                    ]}>
                    <AppText variant="caption" color={active ? colors.primary : colors.text}>
                      {r}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        <Controller
          control={control}
          name="notifyBySms"
          render={({ field: { value, onChange } }) => (
            <View style={styles.switchRow}>
              <AppText variant="body">Notify via SMS</AppText>
              <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary }} />
            </View>
          )}
        />
        <Controller
          control={control}
          name="notifyByPush"
          render={({ field: { value, onChange } }) => (
            <View style={[styles.switchRow, { marginBottom: spacing.lg }]}>
              <AppText variant="body">Notify via Push alert</AppText>
              <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary }} />
            </View>
          )}
        />

        <Button
          label={editing ? 'Save changes' : 'Add contact'}
          icon="check"
          loading={isSubmitting}
          onPress={submit}
        />
      </View>
    </Modal>
  );
}

export function TrustedContactsScreen() {
  const { colors, spacing, radii } = useAppTheme();
  const sessionKind = useAuthStore(s => s.sessionKind);
  const { contacts, loading, error, fetchContacts, addContact, updateContact, removeContact } =
    useContactsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TrustedContact | null>(null);

  useEffect(() => {
    if (sessionKind === 'authenticated') {
      void fetchContacts();
    }
  }, [fetchContacts, sessionKind]);

  const confirmDelete = (contact: TrustedContact) => {
    Alert.alert('Remove contact?', `Remove ${contact.name} from your trusted safety circle?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => void removeContact(contact.id) },
    ]);
  };

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <View style={[styles.header, { marginTop: spacing.lg }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="h1">Trusted contacts</AppText>
          <AppText variant="caption" muted>
            Up to 5 people who receive your SOS alerts ({contacts.length}/5)
          </AppText>
        </View>
        {contacts.length < 5 && sessionKind === 'authenticated' ? (
          <Button
            fullWidth={false}
            label="Add"
            icon="plus"
            onPress={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          />
        ) : null}
      </View>

      {sessionKind === 'preview' ? (
        <View style={{ marginTop: spacing.lg }}>
          <Banner
            tone="info"
            title="Sign in to manage contacts"
            message="Preview mode cannot save trusted contacts to your account. Sign in to add up to 5 contacts."
          />
        </View>
      ) : null}

      {error ? (
        <View style={{ marginTop: spacing.md }}>
          <Banner tone="error" message={error} />
        </View>
      ) : null}

      {contacts.length === 0 && !loading ? (
        <Card tone="tinted" style={{ marginTop: spacing.xl, alignItems: 'center', paddingVertical: spacing.xxl }}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.primaryContainer, borderRadius: radii.pill }]}>
            <Icon name="account-heart-outline" size={34} color={colors.primary} />
          </View>
          <AppText variant="h3" center style={{ marginTop: spacing.lg }}>
            No trusted contacts yet
          </AppText>
          <AppText variant="caption" muted center style={{ marginTop: spacing.xs }}>
            Add family or close friends so they are alerted immediately when you trigger SOS.
          </AppText>
          {sessionKind === 'authenticated' ? (
            <Button
              label="Add your first contact"
              icon="account-plus"
              onPress={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              style={{ marginTop: spacing.xl }}
            />
          ) : null}
        </Card>
      ) : null}

      {contacts.map(contact => (
        <Card key={contact.id} style={{ marginTop: spacing.md }}>
          <View style={styles.contactRow}>
            <View style={[styles.priorityBadge, { backgroundColor: colors.primaryContainer, borderRadius: radii.md }]}>
              <AppText variant="bodyStrong" color={colors.primary}>
                #{contact.priority}
              </AppText>
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <AppText variant="bodyStrong">{contact.name}</AppText>
              <AppText variant="caption" muted>
                {contact.phone} · {contact.relationship}
              </AppText>
            </View>
            <Pressable
              onPress={() => {
                setEditing(contact);
                setModalOpen(true);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${contact.name}`}
              style={{ padding: spacing.xs }}>
              <Icon name="pencil-outline" size={20} color={colors.primary} />
            </Pressable>
            <Pressable
              onPress={() => confirmDelete(contact)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${contact.name}`}
              style={{ padding: spacing.xs, marginLeft: spacing.xs }}>
              <Icon name="trash-can-outline" size={20} color={colors.emergency} />
            </Pressable>
          </View>
        </Card>
      ))}

      <AddEditContactModal
        visible={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSave={async values => {
          const body = {
            name: values.name,
            phone: values.phone,
            email: values.email || undefined,
            relationship: values.relationship,
            priority: values.priority,
            notifyBySms: values.notifyBySms,
            notifyByPush: values.notifyByPush,
          };
          if (editing) {
            await updateContact(editing.id, body);
          } else {
            await addContact(body);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emptyIcon: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  contactRow: { flexDirection: 'row', alignItems: 'center' },
  priorityBadge: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
});
