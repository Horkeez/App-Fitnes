import { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/theme';
import { templates, MockSet } from '@/data/mock';

type EditorTab = 'constructor' | 'workout';

interface SetRow extends MockSet {
  completed: boolean;
}

const REST_OPTIONS = [30, 60, 90, 120];

export default function WorkoutEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const template = useMemo(() => templates.find((t) => t.id === id) ?? templates[0], [id]);

  const [tab, setTab] = useState<EditorTab>('constructor');
  const [name, setName] = useState(template.name);

  // ПЛАН — редактируется в конструкторе
  const [planSets, setPlanSets] = useState<MockSet[]>(template.sets);
  const [restEnabled, setRestEnabled] = useState(template.restEnabled);
  const [restDuration, setRestDuration] = useState(template.restDuration);

  // ФАКТ — редактируется на вкладке «Тренировка», независим от плана
  const [logSets, setLogSets] = useState<SetRow[]>(
    template.sets.map((s) => ({ ...s, completed: false }))
  );

  const doneCount = logSets.filter((s) => s.completed).length;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={20} color={colors.textSecondary} />
        </Pressable>
        <Text style={styles.headerTitle}>{name}</Text>
      </View>

      <View style={styles.subnav}>
        <SubTabButton
          active={tab === 'constructor'}
          label="Конструктор"
          onPress={() => setTab('constructor')}
        />
        <SubTabButton active={tab === 'workout'} label="Тренировка" onPress={() => setTab('workout')} />
      </View>

      {tab === 'constructor' ? (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <TextInput value={name} onChangeText={setName} style={styles.nameInput} />

          <View style={styles.groupRow}>
            <Text style={styles.groupBadge}>{template.muscleGroup}</Text>
            <View style={styles.groupLine} />
          </View>

          <View style={styles.exerciseCard}>
            <ExerciseHeader name={template.exerciseName} />

            <View style={styles.setHeaderRow}>
              <Text style={styles.colLabel} />
              <Text style={[styles.colLabel, styles.colCenter]}>вес, кг</Text>
              <Text style={[styles.colLabel, styles.colCenter]}>повт</Text>
              <Text style={styles.colLabel} />
            </View>

            {planSets.map((s, i) => (
              <View key={i} style={styles.planRow}>
                <Text style={styles.setIndex}>{i + 1}</Text>
                <NumberField
                  value={s.weight}
                  keyboardType="decimal-pad"
                  onChange={(v) =>
                    setPlanSets((prev) =>
                      prev.map((row, idx) => (idx === i ? { ...row, weight: v } : row))
                    )
                  }
                />
                <NumberField
                  value={s.reps}
                  keyboardType="number-pad"
                  onChange={(v) =>
                    setPlanSets((prev) =>
                      prev.map((row, idx) => (idx === i ? { ...row, reps: v } : row))
                    )
                  }
                />
                <Pressable
                  onPress={() => setPlanSets((prev) => prev.filter((_, idx) => idx !== i))}
                  style={styles.delBtn}
                >
                  <Ionicons name="close" size={14} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}

            <Pressable
              style={styles.addSetBtn}
              onPress={() =>
                setPlanSets((prev) => [
                  ...prev,
                  { weight: 0, reps: 0, prevWeight: 0, prevReps: 0 },
                ])
              }
            >
              <Ionicons name="add" size={13} color={colors.textSecondary} />
              <Text style={styles.addSetText}>Добавить подход</Text>
            </Pressable>

            <View style={styles.restRow}>
              <Text style={styles.restLabel}>Таймер отдыха</Text>
              <Pressable
                onPress={() => setRestEnabled((v) => !v)}
                style={[styles.toggle, restEnabled && styles.toggleOn]}
              >
                <View style={[styles.knob, restEnabled && styles.knobOn]} />
              </Pressable>
            </View>
            <View style={styles.chipsRow}>
              {REST_OPTIONS.map((v) => (
                <Pressable
                  key={v}
                  disabled={!restEnabled}
                  onPress={() => setRestDuration(v)}
                  style={[
                    styles.chip,
                    restDuration === v && styles.chipOn,
                    !restEnabled && styles.chipDisabled,
                  ]}
                >
                  <Text
                    style={[styles.chipText, restDuration === v && styles.chipTextOn]}
                  >
                    {v}с
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable style={styles.addExerciseBtn}>
            <Ionicons name="add" size={15} color={colors.surface2} />
            <Text style={styles.addExerciseText}>Добавить упражнение</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <WorkoutRunView
          name={name}
          exerciseName={template.exerciseName}
          sets={logSets}
          setSets={setLogSets}
          doneCount={doneCount}
          restEnabled={restEnabled}
          restDuration={restDuration}
        />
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

function ExerciseHeader({ name }: { name: string }) {
  return (
    <View style={styles.exerciseHeader}>
      <View style={styles.exerciseIcon}>
        <Ionicons name="play" size={15} color={colors.accentDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.exerciseName}>{name}</Text>
        <Text style={styles.exerciseHint}>техника + видео</Text>
      </View>
      <Pressable hitSlop={8}>
        <Ionicons name="ellipsis-vertical" size={17} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

// Поле числа: keyboardType сам не даёт вводить буквы на телефоне,
// плюс мы всё равно фильтруем текст на случай веба (там клавиатура обычная).
function NumberField({
  value,
  keyboardType,
  onChange,
}: {
  value: number;
  keyboardType: 'decimal-pad' | 'number-pad';
  onChange: (v: number) => void;
}) {
  const [text, setText] = useState(String(value));

  function handleChange(raw: string) {
    let cleaned =
      keyboardType === 'decimal-pad' ? raw.replace(/[^0-9.]/g, '') : raw.replace(/[^0-9]/g, '');
    if (keyboardType === 'decimal-pad') {
      const parts = cleaned.split('.');
      if (parts.length > 2) cleaned = parts[0] + '.' + parts.slice(1).join('');
    }
    setText(cleaned);
    const num = parseFloat(cleaned);
    onChange(Number.isNaN(num) ? 0 : num);
  }

  return (
    <TextInput
      value={text}
      onChangeText={handleChange}
      keyboardType={keyboardType}
      style={styles.numberInput}
    />
  );
}

function WorkoutRunView({
  name,
  exerciseName,
  sets,
  setSets,
  doneCount,
  restEnabled,
  restDuration,
}: {
  name: string;
  exerciseName: string;
  sets: SetRow[];
  setSets: React.Dispatch<React.SetStateAction<SetRow[]>>;
  doneCount: number;
  restEnabled: boolean;
  restDuration: number;
}) {
  const [restLeft, setRestLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startRest() {
    if (!restEnabled) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setRestLeft(restDuration);
    timerRef.current = setInterval(() => {
      setRestLeft((left) => {
        if (left === null || left <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return null;
        }
        return left - 1;
      });
    }, 1000);
  }

  function skipRest() {
    if (timerRef.current) clearInterval(timerRef.current);
    setRestLeft(null);
  }

  function toggleDone(i: number) {
    setSets((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, completed: !s.completed } : s))
    );
    const willBeDone = !sets[i].completed;
    if (willBeDone) startRest();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <View style={styles.runHeader}>
        <View>
          <Text style={styles.runTitle}>{name}</Text>
          <Text style={styles.runSub}>
            Сегодня · {doneCount} из {sets.length} подходов
          </Text>
        </View>
        <View style={styles.ring}>
          <Text style={styles.ringText}>{Math.round((doneCount / sets.length) * 100)}%</Text>
        </View>
      </View>

      <View style={styles.exerciseCard}>
        <ExerciseHeader name={exerciseName} />

        <View style={styles.setHeaderRow}>
          <Text style={styles.colLabel} />
          <Text style={[styles.colLabel, styles.colCenter]}>вес, кг</Text>
          <Text style={[styles.colLabel, styles.colCenter]}>повт</Text>
          <Text style={styles.colLabel} />
        </View>

        {sets.map((s, i) => (
          <View key={i}>
            <View style={styles.planRow}>
              <Text style={styles.setIndex}>{i + 1}</Text>
              <NumberField
                value={s.weight}
                keyboardType="decimal-pad"
                onChange={(v) =>
                  setSets((prev) => prev.map((row, idx) => (idx === i ? { ...row, weight: v } : row)))
                }
              />
              <NumberField
                value={s.reps}
                keyboardType="number-pad"
                onChange={(v) =>
                  setSets((prev) => prev.map((row, idx) => (idx === i ? { ...row, reps: v } : row)))
                }
              />
              <Pressable
                onPress={() => toggleDone(i)}
                style={[styles.checkBtn, s.completed && styles.checkBtnOn]}
              >
                <Ionicons
                  name="checkmark"
                  size={16}
                  color={s.completed ? colors.surface2 : colors.textMuted}
                />
              </Pressable>
            </View>
            <Text style={styles.prevHint}>
              прошлый раз {s.prevWeight} кг × {s.prevReps}
            </Text>
          </View>
        ))}

        {restLeft !== null && (
          <View style={styles.restBar}>
            <Ionicons name="time-outline" size={16} color={colors.accentDark} />
            <Text style={styles.restBarLabel}>Отдых</Text>
            <Text style={styles.restBarTime}>
              {Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}
            </Text>
            <Pressable onPress={skipRest} hitSlop={8}>
              <Ionicons name="close" size={15} color={colors.accentDark} />
            </Pressable>
          </View>
        )}

        <Pressable style={styles.addSetBtn}>
          <Ionicons name="add" size={13} color={colors.textSecondary} />
          <Text style={styles.addSetText}>Добавить подход</Text>
        </Pressable>
      </View>

      <Pressable style={styles.finishBtn}>
        <Text style={styles.finishText}>Завершить тренировку</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 15, fontWeight: '500', color: colors.textPrimary },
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
  nameInput: {
    fontSize: 16,
    fontWeight: '500',
    height: 42,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    color: colors.textPrimary,
    backgroundColor: colors.surface2,
  },
  groupRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  groupBadge: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.accentDark,
    backgroundColor: colors.accentBg,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 20,
    overflow: 'hidden',
  },
  groupLine: { flex: 1, height: 0.5, backgroundColor: colors.border },
  exerciseCard: {
    backgroundColor: colors.surface1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 12,
  },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  exerciseIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  exerciseHint: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  setHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  colLabel: { width: 12, fontSize: 10, color: colors.textMuted },
  colCenter: { flex: 1, textAlign: 'center' },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  setIndex: { width: 12, fontSize: 11, color: colors.textMuted },
  numberInput: {
    flex: 1,
    height: 40,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    backgroundColor: colors.surface2,
  },
  delBtn: {
    width: 32,
    height: 40,
    borderRadius: 9,
    borderWidth: 0.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
    paddingVertical: 8,
    marginTop: 10,
  },
  addSetText: { fontSize: 12, color: colors.textSecondary },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
    marginTop: 10,
    paddingTop: 10,
  },
  restLabel: { flex: 1, fontSize: 12, color: colors.textPrimary },
  toggle: {
    width: 36,
    height: 22,
    borderRadius: 20,
    backgroundColor: colors.surface2,
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
  },
  toggleOn: { backgroundColor: colors.accent, borderWidth: 0 },
  knob: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginLeft: 2,
  },
  knobOn: { marginLeft: 18 },
  chipsRow: { flexDirection: 'row', gap: 5, marginTop: 8 },
  chip: {
    flex: 1,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 6,
    alignItems: 'center',
  },
  chipOn: { backgroundColor: colors.accentBg, borderColor: colors.accent },
  chipDisabled: { opacity: 0.4 },
  chipText: { fontSize: 11, color: colors.textSecondary },
  chipTextOn: { color: colors.accentDark, fontWeight: '500' },
  addExerciseBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
    borderRadius: radius.md,
    paddingVertical: 13,
  },
  addExerciseText: { color: colors.surface2, fontSize: 14, fontWeight: '500' },
  runHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  runTitle: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  runSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  ring: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringText: { fontSize: 11, fontWeight: '500', color: colors.accentDark },
  checkBtn: {
    width: 32,
    height: 40,
    borderRadius: 9,
    borderWidth: 0.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnOn: { backgroundColor: colors.accent, borderWidth: 0 },
  prevHint: { fontSize: 10, color: colors.textMuted, marginTop: 4, marginLeft: 16 },
  restBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentBg,
    borderRadius: radius.sm,
    paddingVertical: 9,
    paddingHorizontal: 11,
    marginTop: 10,
  },
  restBarLabel: { fontSize: 13, fontWeight: '500', color: colors.accentDark },
  restBarTime: { fontSize: 15, fontWeight: '500', color: colors.accentDark, marginLeft: 'auto' },
  finishBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 14,
  },
  finishText: { color: colors.surface2, fontSize: 14, fontWeight: '500' },
});
