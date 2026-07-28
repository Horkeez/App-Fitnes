import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/theme';
import { mockProfile } from '@/data/mock';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  // TODO: заменить на SELECT из profiles + последнюю запись weight_log
  const p = mockProfile;
  const initials = p.name.slice(0, 2).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{p.name}</Text>
          <Text style={styles.goal}>Цель: {p.goal}</Text>
        </View>
        <Pressable style={styles.editBtn}>
          <Ionicons name="pencil" size={13} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        <InfoCard label="Пол" value={p.sex} />
        <InfoCard label="Возраст" value={String(p.age)} />
        <InfoCard label="Рост" value={`${p.heightCm} см`} />
        <InfoCard label="Вес" value={`${p.weightKg} кг`} />
      </View>

      <Text style={styles.sectionLabel}>ДНЕВНАЯ ЦЕЛЬ</Text>
      <View style={styles.goalCard}>
        <View style={styles.kcalRow}>
          <Text style={styles.kcalLabel}>Калории</Text>
          <Text style={styles.kcalValue}>{p.targetKcal} ккал</Text>
        </View>
        <View style={styles.macroRow}>
          <MacroCard label="Белки" value={`${p.targetProtein} г`} />
          <MacroCard label="Жиры" value={`${p.targetFat} г`} />
          <MacroCard label="Углеводы" value={`${p.targetCarbs} г`} />
        </View>
      </View>

      <Pressable style={styles.photoBtn}>
        <Ionicons name="camera-outline" size={15} color={colors.textPrimary} />
        <Text style={styles.photoBtnText}>Фото прогресса</Text>
      </Pressable>

      <Pressable style={styles.logoutBtn} onPress={() => supabase.auth.signOut()}>
        <Ionicons name="log-out-outline" size={15} color={colors.danger} />
        <Text style={styles.logoutBtnText}>Выйти</Text>
      </Pressable>
    </ScrollView>
  );
}

function InfoCard({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function MacroCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.macroCard}>
      <Text style={styles.macroLabel}>{label}</Text>
      <Text style={styles.macroValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '500', color: colors.accentDark },
  name: { fontSize: 15, fontWeight: '500', color: colors.textPrimary },
  goal: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  infoCard: {
    width: '48.5%',
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 10,
  },
  infoLabel: { fontSize: 10, color: colors.textSecondary },
  infoValue: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, marginTop: 2 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.6,
    color: colors.textSecondary,
    marginTop: 14,
    marginBottom: 6,
  },
  goalCard: {
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  kcalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  kcalLabel: { fontSize: 13, color: colors.textSecondary },
  kcalValue: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  macroRow: { flexDirection: 'row', gap: 6 },
  macroCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 8,
    paddingVertical: 6,
  },
  macroLabel: { fontSize: 10, color: colors.textSecondary },
  macroValue: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginTop: 2 },
  photoBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingVertical: 12,
    marginTop: 16,
  },
  photoBtnText: { fontSize: 14, color: colors.textPrimary },
  logoutBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 10,
  },
  logoutBtnText: { fontSize: 14, color: colors.danger },
});
