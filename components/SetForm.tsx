import Button from '@/components/ui/Button';
import DatePicker from '@/components/ui/DatePicker';
import TextField from '@/components/ui/TextField';
import { Colors, Spacing } from '@/constants/theme';
import { EMPTY_SET_FORM, SetFormErrors, SetFormValues, toNewSet, validateSet } from '@/lib/validateSet';
import { NewLegoSet } from '@/types/LegoSet';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

type SetFormProps = {
  submitLabel: string;
  onSubmit: (set: NewLegoSet) => void;
  initialValues?: SetFormValues;
};

export default function SetForm({ submitLabel, onSubmit, initialValues = EMPTY_SET_FORM }: SetFormProps) {
  const [values, setValues] = useState<SetFormValues>(initialValues);
  const [errors, setErrors] = useState<SetFormErrors>({});

  const update = <K extends keyof SetFormValues>(field: K) => (value: SetFormValues[K]) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    const found = validateSet(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(toNewSet(values));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
            label="Set Number *"
            placeholder="e.g. 10307"
            value={values.number}
            onChangeText={update('number')}
            error={errors.number}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.rowSpacer} />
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

      <TextField
        label="Set Image Url"
        placeholder="https://..."
        value={values.imageUrl}
        onChangeText={update('imageUrl')}
        optional={true}
      />

      <View style={styles.row}>
        <View style={styles.rowHalf}>
          <TextField
            label="Available Stores"
            placeholder="e.g. Smyths"
            value={values.stores}
            onChangeText={update('stores')}
            optional={true}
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
        label="Add Notes"
        placeholder="Add notes about a set"
        value={values.note}
        onChangeText={update('note')}
        optional={true}
        lineNo={4}
      />

      <Button label={submitLabel} onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
});
