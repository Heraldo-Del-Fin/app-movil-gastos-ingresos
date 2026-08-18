import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { AccountFormData, AccountType, Currency } from '../../types/finance';
import { ACCOUNT_COLORS, ACCOUNT_ICONS } from '../../constants/categories';
import { CURRENCIES } from '../../types/finance';
import { useTheme } from '../../context/ThemeContext';

const schema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  type: z.enum(['checking', 'savings', 'cash', 'credit']),
  currency: z.string().min(1),
  initialBalance: z.string(),
  color: z.string().min(1),
  icon: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

interface AccountFormProps {
  initialData?: Partial<AccountFormData>;
  onSubmit: (data: AccountFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ACCOUNT_TYPES: Array<{ value: AccountType; label: string; icon: string }> = [
  { value: 'checking', label: 'Corriente', icon: 'card' },
  { value: 'savings', label: 'Ahorros', icon: 'cash' },
  { value: 'cash', label: 'Efectivo', icon: 'wallet' },
  { value: 'credit', label: 'Crédito', icon: 'business' },
];

const CURRENCIES_LIST = Object.entries(CURRENCIES).map(([key, val]) => ({
  value: key as Currency,
  label: `${val.symbol} ${key} — ${val.name}`,
}));

export function AccountForm({ initialData, onSubmit, onCancel, isLoading }: AccountFormProps) {
  const { colors } = useTheme();
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? '',
      type: initialData?.type ?? 'checking',
      currency: initialData?.currency ?? 'COP',
      initialBalance: initialData?.initialBalance ?? '0',
      color: initialData?.color ?? ACCOUNT_COLORS[0],
      icon: initialData?.icon ?? 'wallet',
    },
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Nombre */}
        <View style={styles.section}>
          <ThemedText variant="label">Nombre de la cuenta</ThemedText>
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange } }) => (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: errors.name ? colors.danger : colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={value}
                onChangeText={onChange}
                placeholder="Ej: Bancolombia, Efectivo..."
                placeholderTextColor={colors.textDisabled}
              />
            )}
          />
          {errors.name && <ThemedText style={[styles.errorText, { color: colors.danger }]}>{errors.name.message}</ThemedText>}
        </View>

        {/* Tipo */}
        <View style={styles.section}>
          <ThemedText variant="label">Tipo de cuenta</ThemedText>
          <Controller
            control={control}
            name="type"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipRow}>
                {ACCOUNT_TYPES.map((t) => {
                  const isSelected = value === t.value;
                  return (
                    <TouchableOpacity
                      key={t.value}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected ? colors.primary + '22' : colors.surface,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => onChange(t.value)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={t.icon as any}
                        size={14}
                        color={isSelected ? colors.primary : colors.textTertiary}
                      />
                      <ThemedText style={[styles.chipText, { color: isSelected ? colors.primary : colors.textTertiary }]}>
                        {t.label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Moneda */}
        <View style={styles.section}>
          <ThemedText variant="label">Moneda</ThemedText>
          <Controller
            control={control}
            name="currency"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipRow}>
                {CURRENCIES_LIST.map((c) => {
                  const isSelected = value === c.value;
                  return (
                    <TouchableOpacity
                      key={c.value}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected ? colors.primary + '22' : colors.surface,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => onChange(c.value)}
                      activeOpacity={0.8}
                    >
                      <ThemedText style={[styles.chipText, { color: isSelected ? colors.primary : colors.textTertiary }]}>
                        {c.value}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Saldo inicial */}
        <View style={styles.section}>
          <ThemedText variant="label">Saldo inicial</ThemedText>
          <Controller
            control={control}
            name="initialBalance"
            render={({ field: { value, onChange } }) => (
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <ThemedText style={[styles.currencySymbol, { color: colors.textSecondary }]}>$</ThemedText>
                <TextInput
                  style={[styles.amountInput, { color: colors.textPrimary }]}
                  value={value}
                  onChangeText={onChange}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textDisabled}
                />
              </View>
            )}
          />
        </View>

        {/* Color */}
        <View style={styles.section}>
          <ThemedText variant="label">Color</ThemedText>
          <Controller
            control={control}
            name="color"
            render={({ field: { value, onChange } }) => (
              <View style={styles.colorRow}>
                {ACCOUNT_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.colorDot,
                      { backgroundColor: c },
                      value === c && { borderWidth: 2.5, borderColor: colors.textPrimary },
                    ]}
                    onPress={() => onChange(c)}
                    activeOpacity={0.8}
                  >
                    {value === c && <Ionicons name="checkmark" size={14} color="white" />}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
        </View>

        {/* Icono */}
        <View style={styles.section}>
          <ThemedText variant="label">Icono</ThemedText>
          <Controller
            control={control}
            name="icon"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipRow}>
                {ACCOUNT_ICONS.map((icon) => {
                  const isSelected = value === icon;
                  return (
                    <TouchableOpacity
                      key={icon}
                      style={[
                        styles.iconBtn,
                        {
                          backgroundColor: isSelected ? colors.primary + '22' : colors.surface,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => onChange(icon)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={icon as any}
                        size={20}
                        color={isSelected ? colors.primary : colors.textTertiary}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Acciones */}
        <View style={styles.actions}>
          <Button title="Cancelar" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
          <Button
            title={initialData ? 'Guardar' : 'Crear cuenta'}
            variant="primary"
            onPress={handleSubmit((data) => onSubmit(data as AccountFormData))}
            loading={isLoading}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xxl },
  section: { gap: SPACING.sm },
  input: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    fontSize: FONT_SIZE.md,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
  },
  currencySymbol: { fontSize: FONT_SIZE.xl, marginRight: SPACING.xs },
  amountInput: {
    flex: 1,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    paddingVertical: SPACING.md,
  },
  errorText: { fontSize: FONT_SIZE.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  chipText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  actions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm },
});
