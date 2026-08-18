import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../components/ui/ThemedView';
import { ThemedText } from '../components/ui/ThemedText';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../constants/theme';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import { getDatabase } from '../database/database';
import { resetAllData } from '../database/migrations';

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}

function SettingRow({ icon, label, value, onPress, danger }: SettingRowProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View
        style={[
          styles.rowIcon,
          { backgroundColor: danger ? colors.expenseBg : colors.primary + '18' },
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={danger ? colors.danger : colors.primary}
        />
      </View>
      <ThemedText
        style={[
          styles.rowLabel,
          danger && { color: colors.danger },
        ]}
      >
        {label}
      </ThemedText>
      {value && <ThemedText variant="caption">{value}</ThemedText>}
      {onPress && (
        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { theme, setTheme, colors, isDark } = useTheme();

  const THEME_OPTIONS: Array<{
    mode: ThemeMode;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    desc: string;
  }> = [
    { mode: 'dark', label: 'Oscuro', icon: 'moon', desc: 'Fondo negro' },
    { mode: 'light', label: 'Claro', icon: 'sunny', desc: 'Fondo blanco' },
    { mode: 'system', label: 'Auto', icon: 'phone-portrait-outline', desc: 'Según sistema' },
  ];

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* App Info */}
        <View style={styles.appInfo}>
          <View
            style={[
              styles.appIcon,
              {
                backgroundColor: colors.primary + '20',
                borderColor: colors.primary + '40',
              },
            ]}
          >
            <Ionicons name="wallet" size={40} color={colors.primary} />
          </View>
          <ThemedText variant="heading">FinanzasApp</ThemedText>
          <ThemedText variant="caption">Versión 1.0.0</ThemedText>
        </View>

        {/* Apariencia / Selector de Tema */}
        <View style={styles.section}>
          <ThemedText variant="label" style={styles.sectionTitle}>
            Apariencia
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.themeSelectorContainer}>
              {THEME_OPTIONS.map((opt) => {
                const isSelected = theme === opt.mode;
                return (
                  <TouchableOpacity
                    key={opt.mode}
                    style={[
                      styles.themeOptionBtn,
                      {
                        backgroundColor: isSelected
                          ? colors.primary + '20'
                          : colors.surfaceElevated,
                        borderColor: isSelected
                          ? colors.primary
                          : colors.border,
                      },
                    ]}
                    onPress={() => setTheme(opt.mode)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={20}
                      color={isSelected ? colors.primary : colors.textSecondary}
                    />
                    <ThemedText
                      style={[
                        styles.themeOptionLabel,
                        isSelected && { color: colors.primary, fontWeight: FONT_WEIGHT.bold },
                      ]}
                    >
                      {opt.label}
                    </ThemedText>
                    {isSelected && (
                      <View
                        style={[
                          styles.activeDot,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* General */}
        <View style={styles.section}>
          <ThemedText variant="label" style={styles.sectionTitle}>
            General
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingRow icon="cash-outline" label="Moneda principal" value="COP" />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingRow icon="language-outline" label="Idioma" value="Español" />
          </View>
        </View>

        {/* Datos */}
        <View style={styles.section}>
          <ThemedText variant="label" style={styles.sectionTitle}>
            Datos
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingRow
              icon="cloud-upload-outline"
              label="Exportar datos"
              onPress={() => {
                Alert.alert('Próximamente', 'La función de exportación se habilitará en la siguiente actualización.');
              }}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingRow
              icon="cloud-download-outline"
              label="Importar datos"
              onPress={() => {
                Alert.alert('Próximamente', 'La función de importación se habilitará en la siguiente actualización.');
              }}
            />
          </View>
        </View>

        {/* Peligroso */}
        <View style={styles.section}>
          <ThemedText variant="label" style={styles.sectionTitle}>
            Zona de peligro
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SettingRow
              icon="trash-outline"
              label="Eliminar todos los datos"
              danger
              onPress={() => {
                Alert.alert(
                  'Eliminar todos los datos',
                  '¿Estás seguro de que deseas eliminar todas las cuentas, movimientos y presupuestos? Esta acción dejará la aplicación limpia como recién instalada.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Eliminar todo',
                      style: 'destructive',
                      onPress: async () => {
                        try {
                          const db = await getDatabase();
                          await resetAllData(db);
                          Alert.alert('Éxito', 'Se han eliminado todos los datos. La aplicación está lista desde cero.');
                        } catch (e) {
                          Alert.alert('Error', 'No se pudieron eliminar los datos.');
                        }
                      },
                    },
                  ]
                );
              }}
            />
          </View>
        </View>

        <ThemedText variant="caption" style={styles.footer}>
          Hecho con ❤️ para gestionar tus finanzas
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  content: { padding: SPACING.md, gap: SPACING.lg, paddingBottom: 40 },
  appInfo: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
  },
  appIcon: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  section: { gap: SPACING.sm },
  sectionTitle: { paddingHorizontal: SPACING.sm },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  themeSelectorContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  themeOptionBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  themeOptionLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
  },
  divider: {
    height: 1,
    marginLeft: SPACING.md + 34 + SPACING.md,
  },
  footer: {
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});
