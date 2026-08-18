import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ThemedText } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { MovementFormData, MovementType, Account, Category } from '../../types/finance';
import { getAllAccountsWithBalance, getOrCreateCashAccount } from '../../database/repositories/accounts';
import { getCategoriesByType } from '../../database/repositories/categories';
import { useTheme } from '../../context/ThemeContext';

const schema = z.object({
  type: z.enum(['income', 'expense', 'transfer']),
  amount: z.string().min(1, 'Ingresa un monto').refine((v) => parseFloat(v) > 0, 'El monto debe ser mayor a 0'),
  accountId: z.string().min(1, 'Selecciona la cuenta de origen'),
  categoryId: z.string().min(1, 'Selecciona una categoría'),
  description: z.string().optional(),
  date: z.string().min(1),
  notes: z.string().optional(),
  transferToAccountId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface MovementFormProps {
  initialData?: Partial<MovementFormData>;
  onSubmit: (data: MovementFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function MovementForm({ initialData, onSubmit, onCancel, isLoading }: MovementFormProps) {
  const { colors } = useTheme();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCashSelected, setIsCashSelected] = useState<boolean>(
    initialData?.type === 'transfer' ? !initialData.transferToAccountId : true
  );

  const TYPE_OPTIONS: Array<{ value: MovementType; label: string; icon: string; color: string }> = [
    { value: 'expense', label: 'Gasto', icon: 'arrow-up-circle', color: colors.expense },
    { value: 'income', label: 'Ingreso', icon: 'arrow-down-circle', color: colors.income },
    { value: 'transfer', label: 'Transferencia', icon: 'swap-horizontal', color: colors.transfer },
  ];

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: initialData?.type ?? 'expense',
      amount: initialData?.amount?.toString() ?? '',
      accountId: initialData?.accountId ?? '',
      categoryId: initialData?.categoryId ?? '',
      description: initialData?.description ?? '',
      date: initialData?.date ?? format(new Date(), 'yyyy-MM-dd'),
      notes: initialData?.notes ?? '',
      transferToAccountId: initialData?.transferToAccountId ?? '',
    },
  });

  const type = watch('type');
  const accountId = watch('accountId');
  const transferToAccountId = watch('transferToAccountId');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadCategories(type);
  }, [type]);

  async function loadData() {
    const accs = await getAllAccountsWithBalance();
    setAccounts(accs);
    loadCategories(type);
    if (!initialData?.accountId && accs.length > 0) {
      setValue('accountId', accs[0].id);
    }
  }

  async function loadCategories(t: MovementType) {
    if (t === 'transfer') {
      const cats = await getCategoriesByType('both');
      const transferCat = cats.find((c) => c.id === 'cat-transfer') || cats[0];
      if (transferCat) {
        setCategories([transferCat]);
        setValue('categoryId', transferCat.id);
      }
    } else {
      const cats = await getCategoriesByType(t);
      setCategories(cats);
      if (cats.length > 0 && (!initialData?.categoryId || initialData?.type !== t)) {
        setValue('categoryId', cats[0].id);
      }
    }
  }

  async function handleFormSubmit(data: FormData) {
    let finalTransferToId = data.transferToAccountId;
    let finalDescription = data.description?.trim();

    if (data.type === 'transfer') {
      if (isCashSelected || !finalTransferToId) {
        // Obtener o crear cuenta de efectivo automáticamente
        const cashAcc = await getOrCreateCashAccount();
        finalTransferToId = cashAcc.id;
        if (!finalDescription) {
          finalDescription = 'Retiro de efectivo';
        }
      } else {
        if (finalTransferToId === data.accountId) {
          Alert.alert('Error de transferencia', 'La cuenta de origen y destino no pueden ser la misma.');
          return;
        }
        if (!finalDescription) {
          const destAccount = accounts.find((a) => a.id === finalTransferToId);
          finalDescription = `Transferencia a ${destAccount?.name || 'otra cuenta'}`;
        }
      }
    } else {
      if (!finalDescription) {
        finalDescription = data.type === 'income' ? 'Ingreso' : 'Gasto';
      }
    }

    await onSubmit({
      ...data,
      description: finalDescription,
      transferToAccountId: finalTransferToId,
    } as MovementFormData);
  }

  // Filtrar cuentas destino (excluyendo la cuenta de origen)
  const otherAccounts = accounts.filter((a) => a.id !== accountId && a.type !== 'cash' && a.name.toLowerCase() !== 'efectivo');

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Tipo de movimiento */}
        <View style={styles.section}>
          <ThemedText variant="label">Tipo de movimiento</ThemedText>
          <Controller
            control={control}
            name="type"
            render={({ field: { value, onChange } }) => (
              <View style={styles.typeRow}>
                {TYPE_OPTIONS.map((opt) => {
                  const isSelected = value === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[
                        styles.typeBtn,
                        {
                          backgroundColor: isSelected ? opt.color + '22' : colors.surface,
                          borderColor: isSelected ? opt.color : colors.border,
                        },
                      ]}
                      onPress={() => {
                        onChange(opt.value);
                        if (opt.value === 'transfer') {
                          setIsCashSelected(true);
                        }
                      }}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={opt.icon as any}
                        size={18}
                        color={isSelected ? opt.color : colors.textTertiary}
                      />
                      <ThemedText style={[styles.typeBtnText, { color: isSelected ? opt.color : colors.textTertiary }]}>
                        {opt.label}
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
          <ThemedText variant="label">Monto</ThemedText>
          <Controller
            control={control}
            name="amount"
            render={({ field: { value, onChange } }) => (
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: errors.amount ? colors.danger : colors.border },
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

        {/* Cuentas Origen y Destino para Transferencias */}
        {type === 'transfer' ? (
          <>
            {/* Cuenta Origen */}
            <View style={styles.section}>
              <ThemedText variant="label">De la Cuenta (Origen — Sale dinero)</ThemedText>
              <Controller
                control={control}
                name="accountId"
                render={({ field: { value, onChange } }) => (
                  <View style={styles.chipRow}>
                    {accounts.map((acc) => {
                      const isSelected = value === acc.id;
                      return (
                        <TouchableOpacity
                          key={acc.id}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: isSelected ? acc.color + '22' : colors.surface,
                              borderColor: isSelected ? acc.color : colors.border,
                            },
                          ]}
                          onPress={() => {
                            onChange(acc.id);
                            if (transferToAccountId === acc.id) {
                              setValue('transferToAccountId', '');
                              setIsCashSelected(true);
                            }
                          }}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name={acc.icon as any}
                            size={14}
                            color={isSelected ? acc.color : colors.textTertiary}
                          />
                          <ThemedText style={[styles.chipText, { color: isSelected ? acc.color : colors.textTertiary }]}>
                            {acc.name}
                          </ThemedText>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              />
            </View>

            {/* Destino de la Transferencia */}
            <View style={styles.section}>
              <ThemedText variant="label">A la Cuenta (Destino — Entra dinero)</ThemedText>

              {/* Opción 1: Retiro de Efectivo */}
              <TouchableOpacity
                style={[
                  styles.cashRetiroBtn,
                  {
                    backgroundColor: isCashSelected ? colors.income + '20' : colors.surface,
                    borderColor: isCashSelected ? colors.income : colors.border,
                  },
                ]}
                onPress={() => {
                  setIsCashSelected(true);
                  setValue('transferToAccountId', '');
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.cashRetiroIcon, { backgroundColor: colors.income + '22' }]}>
                  <Ionicons name="wallet" size={20} color={colors.income} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText style={[styles.cashRetiroTitle, isCashSelected && { color: colors.income, fontWeight: FONT_WEIGHT.bold }]}>
                    Retiro de efectivo (Cuenta Efectivo)
                  </ThemedText>
                  <ThemedText variant="caption" style={{ color: colors.textTertiary }}>
                    Acredita el dinero en tu cuenta de Efectivo
                  </ThemedText>
                </View>
                {isCashSelected ? (
                  <Ionicons name="checkmark-circle" size={22} color={colors.income} />
                ) : (
                  <Ionicons name="ellipse-outline" size={22} color={colors.textTertiary} />
                )}
              </TouchableOpacity>

              {/* Opción 2: Otra Cuenta Bancaria */}
              {otherAccounts.length > 0 && (
                <View style={{ marginTop: SPACING.sm }}>
                  <ThemedText variant="caption" style={{ marginBottom: SPACING.xs, color: colors.textTertiary }}>
                    O transferir a otra cuenta bancaria:
                  </ThemedText>
                  <Controller
                    control={control}
                    name="transferToAccountId"
                    render={({ field: { value, onChange } }) => (
                      <View style={styles.chipRow}>
                        {otherAccounts.map((acc) => {
                          const isSelected = !isCashSelected && value === acc.id;
                          return (
                            <TouchableOpacity
                              key={acc.id}
                              style={[
                                styles.chip,
                                {
                                  backgroundColor: isSelected ? acc.color + '22' : colors.surface,
                                  borderColor: isSelected ? acc.color : colors.border,
                                },
                              ]}
                              onPress={() => {
                                setIsCashSelected(false);
                                onChange(acc.id);
                              }}
                              activeOpacity={0.8}
                            >
                              <Ionicons
                                name={acc.icon as any}
                                size={14}
                                color={isSelected ? acc.color : colors.textTertiary}
                              />
                              <ThemedText style={[styles.chipText, { color: isSelected ? acc.color : colors.textTertiary }]}>
                                {acc.name}
                              </ThemedText>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  />
                </View>
              )}
            </View>
          </>
        ) : (
          /* Para Gastos e Ingresos normales */
          <>
            {/* Cuenta */}
            <View style={styles.section}>
              <ThemedText variant="label">Cuenta</ThemedText>
              <Controller
                control={control}
                name="accountId"
                render={({ field: { value, onChange } }) => (
                  <View style={styles.chipRow}>
                    {accounts.map((acc) => {
                      const isSelected = value === acc.id;
                      return (
                        <TouchableOpacity
                          key={acc.id}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: isSelected ? acc.color + '22' : colors.surface,
                              borderColor: isSelected ? acc.color : colors.border,
                            },
                          ]}
                          onPress={() => onChange(acc.id)}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name={acc.icon as any}
                            size={14}
                            color={isSelected ? acc.color : colors.textTertiary}
                          />
                          <ThemedText style={[styles.chipText, { color: isSelected ? acc.color : colors.textTertiary }]}>
                            {acc.name}
                          </ThemedText>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              />
            </View>

            {/* Categoría */}
            <View style={styles.section}>
              <ThemedText variant="label">Categoría</ThemedText>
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
          </>
        )}

        {/* Descripción */}
        <View style={styles.section}>
          <ThemedText variant="label">Descripción (opcional)</ThemedText>
          <Controller
            control={control}
            name="description"
            render={({ field: { value, onChange } }) => (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={value}
                onChangeText={onChange}
                placeholder={type === 'transfer' ? 'Ej: Retiro cajero, Pago a cuenta...' : '¿En qué consistió?'}
                placeholderTextColor={colors.textDisabled}
              />
            )}
          />
        </View>

        {/* Fecha */}
        <View style={styles.section}>
          <ThemedText variant="label">Fecha</ThemedText>
          <Controller
            control={control}
            name="date"
            render={({ field: { value, onChange } }) => (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={value}
                onChangeText={onChange}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textDisabled}
              />
            )}
          />
        </View>

        {/* Notas */}
        <View style={styles.section}>
          <ThemedText variant="label">Notas adicionales (opcional)</ThemedText>
          <Controller
            control={control}
            name="notes"
            render={({ field: { value, onChange } }) => (
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={value}
                onChangeText={onChange}
                placeholder="Detalles adicionales..."
                placeholderTextColor={colors.textDisabled}
                multiline
                numberOfLines={3}
              />
            )}
          />
        </View>

        {/* Botones de acción */}
        <View style={styles.actions}>
          <Button title="Cancelar" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
          <Button
            title={initialData ? 'Guardar cambios' : 'Registrar'}
            variant="primary"
            onPress={handleSubmit(handleFormSubmit)}
            loading={isLoading}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  section: {
    gap: SPACING.sm,
  },
  typeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  typeBtnText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
  },
  currencySymbol: {
    fontSize: FONT_SIZE.xl,
    marginRight: SPACING.xs,
  },
  amountInput: {
    flex: 1,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    paddingVertical: SPACING.md,
  },
  input: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    fontSize: FONT_SIZE.md,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    marginTop: -SPACING.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  cashRetiroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  cashRetiroIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashRetiroTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
});
