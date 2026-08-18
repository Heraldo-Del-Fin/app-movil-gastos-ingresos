import React, { useEffect, useState } from 'react';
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
import { format } from 'date-fns';
import { ThemedText } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { BudgetFormData, BudgetPeriod, Category } from '../../types/finance';
import { getCategoriesByType } from '../../database/repositories/categories';
import { useTheme } from '../../context/ThemeContext';

const schema = z.object({
  categoryId: z.string().min(1, 'Selecciona una categoría'),
  amount: z.string().min(1).refine((v) => parseFloat(v) > 0, 'El monto debe ser mayor a 0'),
  period: z.enum(['monthly', 'weekly', 'yearly']),
  startDate: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

interface BudgetFormProps {
  initialData?: Partial<BudgetFormData>;
  onSubmit: (data: BudgetFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const PERIOD_OPTIONS: Array<{ value: BudgetPeriod; label: string }> = [
  { value: 'monthly', label: 'Mensual' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'yearly', label: 'Anual' },
];

export function BudgetForm({ initialData, onSubmit, onCancel, isLoading }: BudgetFormProps) {
  const { colors } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);

  const { control, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryId: initialData?.categoryId ?? '',
      amount: initialData?.amount ?? '',
      period: initialData?.period ?? 'monthly',
      startDate: initialData?.startDate ?? format(new Date(), 'yyyy-MM-dd'),
    },
  });

  useEffect(() => {
    getCategoriesByType('expense').then((cats) => {
      setCategories(cats);
      if (!initialData?.categoryId && cats.length > 0) {
        setValue('categoryId', cats[0].id);
      }
    });
  }, []);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Categoría */}
        <View style={styles.section}>
          <ThemedText variant="label">Categoría de gasto</ThemedText>
          <Controller
            control={control}
            name="categoryId"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipRow}>
                {categories.map((cat) => {
                  const isSelected = value === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected ? cat.color + '22' : colors.surface,
                          borderColor: isSelected ? cat.color : colors.border,
                        },
                      ]}
                      onPress={() => onChange(cat.id)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={cat.icon as any}
                        size={14}
                        color={isSelected ? cat.color : colors.textTertiary}
                      />
                      <ThemedText style={[styles.chipText, { color: isSelected ? cat.color : colors.textTertiary }]}>
                        {cat.name}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
          {errors.categoryId && <ThemedText style={[styles.errorText, { color: colors.danger }]}>{errors.categoryId.message}</ThemedText>}
        </View>

        {/* Período */}
        <View style={styles.section}>
          <ThemedText variant="label">Período</ThemedText>
          <Controller
            control={control}
            name="period"
            render={({ field: { value, onChange } }) => (
              <View style={styles.typeRow}>
                {PERIOD_OPTIONS.map((p) => {
                  const isSelected = value === p.value;
                  return (
                    <TouchableOpacity
                      key={p.value}
                      style={[
                        styles.typeBtn,
                        {
                          backgroundColor: isSelected ? colors.primary + '22' : colors.surface,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => onChange(p.value)}
                      activeOpacity={0.8}
                    >
                      <ThemedText
                        style={[
                          styles.typeBtnText,
                          { color: isSelected ? colors.primary : colors.textTertiary },
                          isSelected && { fontWeight: FONT_WEIGHT.bold },
                        ]}
                      >
                        {p.label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Monto */}
        <View style={styles.section}>
          <ThemedText variant="label">Monto límite</ThemedText>
          <Controller
            control={control}
            name="amount"
            render={({ field: { value, onChange } }) => (
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.surface,
                    borderColor: errors.amount ? colors.danger : colors.border,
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
          {errors.amount && <ThemedText style={[styles.errorText, { color: colors.danger }]}>{errors.amount.message}</ThemedText>}
        </View>

        {/* Acciones */}
        <View style={styles.actions}>
          <Button title="Cancelar" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
          <Button
            title="Crear presupuesto"
            variant="primary"
            onPress={handleSubmit((data) => onSubmit(data as BudgetFormData))}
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
  typeRow: { flexDirection: 'row', gap: SPACING.sm },
  typeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  typeBtnText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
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
  actions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm },
});
