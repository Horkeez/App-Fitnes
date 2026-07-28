import { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, stickerColors } from '@/theme';
import { calendarEvents, MockCalendarEvent, TODAY } from '@/data/mock';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const DAYS_IN_MONTH = 31;
const FIRST_WEEKDAY_OFFSET = 2; // 1 июля 2026 — среда, ставим пустые ячейки Пн/Вт

export default function CalendarScreen() {
  // TODO: заменить на SELECT из calendar_events (см. schema.sql) за текущий месяц
  const [events, setEvents] = useState<MockCalendarEvent[]>(calendarEvents);
  const [selectedDay, setSelectedDay] = useState(TODAY);
  const [noteText, setNoteText] = useState('');
  const [pickedColor, setPickedColor] = useState(stickerColors[1].c);

  const dayEvents = useMemo(
    () => events.filter((e) => e.day === selectedDay),
    [events, selectedDay]
  );

  const trainingsThisWeek = useMemo(() => {
    // Простой пример: неделя = 7 дней вокруг today, считаем тренировки
    const start = TODAY - ((TODAY - 1) % 7);
    return events.filter(
      (e) => e.color === colors.accent && e.day >= start && e.day < start + 7
    ).length;
  }, [events]);

  function addNote() {
    const preset = stickerColors.find((s) => s.c === pickedColor);
    const title = noteText.trim() || preset?.n || 'Заметка';
    setEvents((prev) => [...prev, { day: selectedDay, title, color: pickedColor }]);
    setNoteText('');
  }

  function removeEvent(idx: number) {
    const target = dayEvents[idx];
    setEvents((prev) => {
      const copy = [...prev];
      const realIdx = copy.findIndex((e) => e === target);
      if (realIdx >= 0) copy.splice(realIdx, 1);
      return copy;
    });
  }

  function openEvent(evt: MockCalendarEvent) {
    if (evt.templateId) {
      router.push(`/workouts/${evt.templateId}`);
    }
  }

  const cells: (number | null)[] = [
    ...Array(FIRST_WEEKDAY_OFFSET).fill(null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.statsRow}>
        <StatCard label="За год" value="98" />
        <StatCard label="В месяце" value="12" />
        <StatCard label="На неделе" value={`${trainingsThisWeek}/7`} />
      </View>

      <View style={styles.monthHeader}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.monthLabel}>Июль 2026</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((w) => (
          <Text key={w} style={styles.weekday}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (day === null) return <View key={`empty-${idx}`} style={styles.dayCell} />;
          const dayEvts = events.filter((e) => e.day === day);
          const isToday = day === TODAY;
          const isSelected = day === selectedDay;
          return (
            <Pressable
              key={day}
              onPress={() => setSelectedDay(day)}
              style={[
                styles.dayCell,
                isToday && styles.dayCellToday,
                isSelected && styles.dayCellSelected,
              ]}
            >
              <Text style={styles.dayNumber}>{day}</Text>
              <View style={styles.dotsRow}>
                {dayEvts.slice(0, 3).map((e, i) => (
                  <View key={i} style={[styles.dot, { backgroundColor: e.color }]} />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelDate}>{selectedDay} июля 2026</Text>

        {dayEvents.length === 0 ? (
          <Text style={styles.panelEmpty}>Пусто — добавь заметку</Text>
        ) : (
          dayEvents.map((e, idx) => (
            <Pressable
              key={idx}
              onPress={() => openEvent(e)}
              style={styles.eventRow}
            >
              <View style={[styles.dot, { width: 10, height: 10, backgroundColor: e.color }]} />
              <Text style={styles.eventTitle}>{e.title}</Text>
              <Pressable onPress={() => removeEvent(idx)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.textMuted} />
              </Pressable>
            </Pressable>
          ))
        )}

        <View style={styles.panelDivider} />

        <TextInput
          value={noteText}
          onChangeText={setNoteText}
          placeholder="Заметка: СПА, бассейн, плавание…"
          placeholderTextColor={colors.textMuted}
          style={styles.noteInput}
        />

        <View style={styles.noteFooter}>
          <View style={styles.swatchRow}>
            {stickerColors.map((s) => (
              <Pressable
                key={s.c}
                onPress={() => setPickedColor(s.c)}
                style={[
                  styles.swatch,
                  { backgroundColor: s.c },
                  pickedColor === s.c && styles.swatchOn,
                ]}
              />
            ))}
          </View>
          <Pressable onPress={addNote} style={styles.addBtn}>
            <Text style={styles.addBtnText}>Добавить</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface1,
    borderRadius: radius.sm,
    padding: 10,
  },
  statLabel: { fontSize: 11, color: colors.textSecondary },
  statValue: { fontSize: 20, fontWeight: '500', color: colors.textPrimary, marginTop: 2 },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthLabel: { fontSize: 15, fontWeight: '500', color: colors.textPrimary },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekday: { flex: 1, textAlign: 'center', fontSize: 11, color: colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    marginBottom: 2,
  },
  dayCellToday: { borderWidth: 1.5, borderColor: colors.borderStrong },
  dayCellSelected: { backgroundColor: colors.surface1 },
  dayNumber: { fontSize: 13, color: colors.textPrimary },
  dotsRow: { flexDirection: 'row', gap: 2, height: 5, marginTop: 2 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  panel: {
    marginTop: 14,
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  panelDate: { fontSize: 12, color: colors.textSecondary, marginBottom: 6 },
  panelEmpty: { fontSize: 13, color: colors.textMuted, paddingVertical: 6 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  eventTitle: { flex: 1, fontSize: 14, color: colors.textPrimary },
  panelDivider: {
    height: 0.5,
    backgroundColor: colors.border,
    marginTop: 6,
    marginBottom: 10,
  },
  noteInput: {
    height: 38,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    fontSize: 13,
    marginBottom: 10,
    color: colors.textPrimary,
    backgroundColor: colors.surface2,
  },
  noteFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  swatchRow: { flexDirection: 'row', gap: 6 },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: colors.textPrimary },
  addBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  addBtnText: { color: colors.surface2, fontSize: 12, fontWeight: '500' },
});
