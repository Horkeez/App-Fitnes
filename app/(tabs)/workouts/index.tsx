import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/theme';
import { calendarEvents, templates, TODAY } from '@/data/mock';

type SubTab = 'today' | 'mylist';

export default function WorkoutsScreen() {
  const [tab, setTab] = useState<SubTab>('today');
  // TODO: заменить на SELECT из calendar_events где date = сегодня
  const todayEvents = calendarEvents.filter((e) => e.day === TODAY);

  return (
    <View style={styles.screen}>
      <View style={styles.subnav}>
        <SubTabButton active={tab === 'today'} label="Сегодня" onPress={() => setTab('today')} />
        <SubTabButton
          active={tab === 'mylist'}
          label="Мои тренировки"
          onPress={() => setTab('mylist')}
        />
      </View>

      {tab === 'today' ? (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <Text style={styles.dateLabel}>28 июля, вторник</Text>
          {todayEvents.length === 0 ? (
            <Text style={styles.empty}>На сегодня ничего не запланировано</Text>
          ) : (
            todayEvents.map((e, idx) => (
              <TodayCard
                key={idx}
                title={e.title}
                color={e.color}
                isTraining={!!e.templateId}
                onPress={() => e.templateId && router.push(`/workouts/${e.templateId}`)}
              />
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {templates.map((t) => (
            <Pressable key={t.id} style={styles.tplRow} onPress={() => router.push(`/workouts/${t.id}`)}>
              <View style={styles.tplIcon}>
                <MaterialCommunityIcons name="dumbbell" size={17} color={colors.accentDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tplName}>{t.name}</Text>
                <Text style={styles.tplMeta}>
                  {t.muscleGroup} · {t.sets.length} подхода
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
          <Pressable style={styles.newBtn}>
            <Ionicons name="add" size={16} color={colors.surface2} />
            <Text style={styles.newBtnText}>Новая тренировка</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

function SubTabButton({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.subTabBtn}>
      <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{label}</Text>
      <View style={[styles.subTabUnderline, active && styles.subTabUnderlineActive]} />
    </Pressable>
  );
}

function TodayCard({
  title,
  color,
  isTraining,
  onPress,
}: {
  title: string;
  color: string;
  isTraining: boolean;
  onPress: () => void;
}) {
  const [done, setDone] = useState(false);
  return (
    <Pressable style={styles.todayCard} onPress={isTraining ? onPress : undefined}>
      <View style={[styles.todayIcon, { backgroundColor: color + '22' }]}>
        <MaterialCommunityIcons
          name={isTraining ? 'dumbbell' : 'water'}
          size={17}
          color={color}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.todayTitle}>{title}</Text>
        <Text style={styles.todaySub}>{isTraining ? '0 из 3 подходов' : 'Заметка на сегодня'}</Text>
      </View>
      {isTraining ? (
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      ) : (
        <Pressable
          onPress={() => setDone((d) => !d)}
          style={[styles.checkBtn, done && styles.checkBtnOn]}
        >
          <Ionicons name="checkmark" size={16} color={done ? colors.surface2 : colors.textMuted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  subnav: {
    flexDirection: 'row',
    backgroundColor: colors.surface1,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    paddingTop: 8,
  },
  subTabBtn: { flex: 1, alignItems: 'center', paddingBottom: 10 },
  subTabText: { fontSize: 13, fontWeight: '500', color: colors.textMuted },
  subTabTextActive: { color: colors.textPrimary },
  subTabUnderline: { height: 2, width: '60%', marginTop: 8, backgroundColor: 'transparent' },
  subTabUnderlineActive: { backgroundColor: colors.textPrimary },
  dateLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 10 },
  empty: { fontSize: 13, color: colors.textMuted, paddingVertical: 8 },
  todayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 8,
  },
  todayIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayTitle: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  todaySub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnOn: { backgroundColor: colors.accent, borderWidth: 0 },
  tplRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 8,
  },
  tplIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tplName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  tplMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  newBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
    borderRadius: radius.md,
    paddingVertical: 13,
    marginTop: 4,
  },
  newBtnText: { color: colors.surface2, fontSize: 14, fontWeight: '500' },
});
