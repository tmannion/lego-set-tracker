import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import Button from '@/components/ui/Button';
import DatePicker from '@/components/ui/DatePicker';
import PrioritySelector from '@/components/ui/PrioritySelector';
import StoreChipGroup from '@/components/ui/StoreChipGroup';
import TextField from '@/components/ui/TextField';
import { STORES } from '@/constants/stores';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { LookupError, SetLookup, foundMessage, lookupSet } from '@/lib/brickset';
import { getReviewSummary, getReviewSummaryForNumber } from '@/lib/reviewSummary';
import { hasGeminiKey } from '@/lib/gemini';
import { EMPTY_SET_FORM, SetFormErrors, SetFormValues, toNewSet, validateSet, withLookup } from '@/lib/validateSet';
import { NewLegoSet } from '@/types/LegoSet';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type SetFormProps = {
  submitLabel: string;
  onSubmit: (set: NewLegoSet) => void;
  initialValues?: SetFormValues;
  initialMessage?: string;
  /** Set found by the scanner: summarise its reviews into Notes when the form opens. */
  initialLookup?: SetLookup;
};

export default function SetForm({ submitLabel, onSubmit, initialValues = EMPTY_SET_FORM, initialMessage, initialLookup }: SetFormProps) {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const [values, setValues] = useState<SetFormValues>(initialValues);
  const [errors, setErrors] = useState<SetFormErrors>({});
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(initialMessage ?? null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryMessage, setSummaryMessage] = useState<string | null>(null);

  const update = <K extends keyof SetFormValues>(field: K) => (value: SetFormValues[K]) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  const addReviewSummary = async (found: SetLookup) => {
    // Notes already typed: leave them, and skip the extra Brickset and Gemini calls.
    if (values.note.trim()) return;
    setIsSummarizing(true);
    setSummaryMessage('Summarising Brickset reviews…');
    const result = await getReviewSummary(found);
    const summary = result.summary;
    if (summary) {
      // Only fill Notes if it is still empty (you may have typed while waiting).
      setValues((prev) => (prev.note.trim() ? prev : { ...prev, note: summary }));
    }
    setSummaryMessage(result.message);
    setIsSummarizing(false);
  };

  // Summarise reviews button: only needs the set number. Adds below any Notes already typed.
  const handleSummarizeOnly = async () => {
    setIsSummarizing(true);
    setSummaryMessage('Summarising Brickset reviews…');
    const result = await getReviewSummaryForNumber(values.number);
    const summary = result.summary;
    if (summary) {
      setValues((prev) => ({ ...prev, note: prev.note.trim() ? `${prev.note.trim()}\n\n${summary}` : summary }));
    }
    setSummaryMessage(result.message);
    setIsSummarizing(false);
  };

  // Scanner path: the form opens already filled, so start the summary once.
  const startedInitial = useRef(false);
  useEffect(() => {
    if (initialLookup && !startedInitial.current) {
      startedInitial.current = true;
      addReviewSummary(initialLookup);
    }
  });

  const handleLookup = async () => {
    if (!values.number.trim()) {
      setLookupMessage('Type a set number first.');
      return;
    }
    setIsLookingUp(true);
    setLookupMessage(null);
    try {
      const found = await lookupSet(values.number);
      setValues((prev) => withLookup(prev, found));
      setErrors({});
      setLookupMessage(foundMessage(found));
      addReviewSummary(found);
    } catch (error) {
      setLookupMessage(error instanceof LookupError ? error.message : 'Lookup failed. Try again.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleSubmit = () => {
    const found = validateSet(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(toNewSet(values));
  };

  return (
    // iOS: the ScrollView adds space for the keyboard and scrolls the focused field into view.
    // Android: KeyboardAvoidingView shrinks the form above the keyboard instead.
    <KeyboardAvoidingView style={styles.container} behavior="height" enabled={Platform.OS === 'android'}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        {/* Wishlist or Owned */}
        <View style={styles.statusRow}>
          {(['wanted', 'owned'] as const).map((status) => {
            const isSelected = values.status === status;
            return (
              <Pressable
                key={status}
                style={[styles.statusOption, isSelected && styles.statusOptionSelected]}
                onPress={() => update('status')(status)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                {isSelected && <Ionicons name="checkmark" size={16} color={Colors.onAccent} />}
                <Text style={[styles.statusText, isSelected && styles.statusTextSelected]}>
                  {status === 'wanted' ? 'Wishlist' : 'Owned'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Priority only matters for sets you still want */}
        {values.status === 'wanted' && (
          <PrioritySelector value={values.priority} onChange={update('priority')} />
        )}

        {/* Set Number + Look up: type a number, tap Look up, the rest fills in */}
        <View style={styles.lookupRow}>
          <View style={styles.rowHalf}>
            <TextField
              label="Set Number *"
              placeholder="e.g. 10307"
              value={values.number}
              onChangeText={update('number')}
              error={errors.number}
              keyboardType="numeric"
            />
          </View>
          <Pressable
            style={[styles.lookupButton, isLookingUp && styles.lookupButtonBusy]}
            onPress={handleLookup}
            disabled={isLookingUp}
            accessibilityLabel="Look up set details"
          >
            {isLookingUp ? (
              <ActivityIndicator color={Colors.onAccent} />
            ) : (
              <Text style={styles.lookupButtonText}>Look up</Text>
            )}
          </Pressable>
        </View>
        {lookupMessage && <Text style={styles.lookupMessage}>{lookupMessage}</Text>}

        <TextField
          label="Set Name *"
          placeholder="e.g. Eiffel Tower"
          value={values.name}
          onChangeText={update('name')}
          error={errors.name}
        />

        <View style={styles.row}>
          <View style={styles.rowHalf}>
            <TextField
              label="Price (€) *"
              placeholder="0.00"
              value={values.price}
              onChangeText={update('price')}
              error={errors.price}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.rowSpacer} />
          <View style={styles.rowHalf}>
            <TextField
              label="Piece Count *"
              placeholder="e.g. 10001"
              value={values.pieceCount}
              onChangeText={update('pieceCount')}
              error={errors.pieceCount}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.rowHalf}>
            <TextField
              label="Theme *"
              placeholder="e.g. Icons"
              value={values.theme}
              onChangeText={update('theme')}
              error={errors.theme}
            />
          </View>
          <View style={styles.rowSpacer} />
          <View style={styles.rowHalf}>
            <DatePicker
              label="Retire Date"
              value={values.retireDate}
              onChange={update('retireDate')}
              optional={true}
            />
          </View>
        </View>

        <TextField
          label="Set Image Url"
          placeholder="https://..."
          value={values.imageUrl}
          onChangeText={update('imageUrl')}
          optional={true}
        />

        <StoreChipGroup
          label="Available Stores"
          options={STORES}
          value={values.stores}
          onChange={update('stores')}
          optional={true}
        />

        {hasGeminiKey() && (
          <Pressable
            style={[styles.summaryButton, isSummarizing && styles.lookupButtonBusy]}
            onPress={handleSummarizeOnly}
            disabled={isSummarizing}
            accessibilityLabel="Summarise Brickset reviews into Notes"
          >
            <Text style={styles.summaryButtonText}>Summarise reviews</Text>
          </Pressable>
        )}
        {summaryMessage && (
          <View style={styles.summaryRow}>
            {isSummarizing && <ActivityIndicator size="small" color={Colors.accent} />}
            <Text style={styles.summaryMessage}>{summaryMessage}</Text>
          </View>
        )}
        <TextField
          label="Add Notes"
          placeholder="Add notes about a set"
          value={values.note}
          onChangeText={update('note')}
          optional={true}
          lineNo={4}
        />

        <Button label={submitLabel} onPress={handleSubmit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  row: {
    flexDirection: 'row',
  },
  rowHalf: {
    flex: 1,
  },
  rowSpacer: {
    width: Spacing.md,
  },
  lookupRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  lookupButton: {
    // Lines the button up with the input box, below the field label.
    marginTop: FontSize.sm + Spacing.xs + 4,
    minHeight: 44,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookupButtonBusy: {
    opacity: 0.7,
  },
  lookupButtonText: {
    color: Colors.onAccent,
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: Colors.backgroundCard,
  },
  statusOptionSelected: {
    backgroundColor: Colors.accent,
  },
  statusText: {
    color: Colors.accent,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  statusTextSelected: {
    color: Colors.onAccent,
  },
  summaryButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accent,
    marginBottom: Spacing.sm,
  },
  summaryButtonText: {
    color: Colors.accent,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  summaryMessage: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  lookupMessage: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
});
