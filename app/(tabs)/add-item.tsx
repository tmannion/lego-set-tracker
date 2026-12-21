import Button from '@/components/ui/Button';
import TextField from '@/components/ui/TextField';
import DatePicker from '@/components/ui/DatePicker';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { SetsContext } from '@/context/SetsContext';
import { useContext, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

type FormErrors = Partial<Record<'name' | 'number' | 'price' | 'theme' | 'pieceCount', string>>;

// Local yyyy-mm-dd. toISOString() uses UTC, which gives the day before in Irish summer time.
const toDateString = (d: Date) => {
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

export default function AddItem() {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [theme, setTheme] = useState('');
  const [price, setPrice] = useState('');
  const [pieceCount, setPieceCount] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stores, setStores] = useState('');
  const [retireDate, setRetireDate] = useState<Date | null>(null);
  const [note, setNote] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});

  const context = useContext(SetsContext);

  const isWholeNumber = (text: string) => /^\d+$/.test(text.trim());
  // Accept "12,99" as well as "12.99"
  const toPrice = (text: string) => Number(text.trim().replace(',', '.'));

  const validate = (): FormErrors => {
    const found: FormErrors = {};
    if (!name.trim()) found.name = 'Enter a set name';
    if (!isWholeNumber(number)) found.number = 'Enter a set number, e.g. 10307';
    const priceValue = toPrice(price);
    if (!price.trim() || Number.isNaN(priceValue) || priceValue < 0) found.price = 'Enter a price, e.g. 99.99';
    if (!theme.trim()) found.theme = 'Enter a theme';
    if (!isWholeNumber(pieceCount)) found.pieceCount = 'Enter a piece count';
    return found;
  };

  const handleSubmit = () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    context?.addSet({
      id: Date.now().toString(),
      name: name.trim(),
      number: parseInt(number, 10),
      theme: theme.trim(),
      price: toPrice(price),
      pieceCount: parseInt(pieceCount, 10),
      imageUrl: imageUrl.trim() || undefined,
      stores: stores.trim() || undefined,
      retirementDate: retireDate ? toDateString(retireDate) : undefined,
      note: note.trim() || undefined,
    });

    Alert.alert('Success', 'Set added to your wishlist!');
    setName('');
    setNumber('');
    setTheme('');
    setPrice('');
    setPieceCount('');
    setImageUrl('');
    setStores('');
    setRetireDate(null);
    setNote('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Add a Set</Text>

      {/* Set Name — full width */}
      <TextField
        label="Set Name *"
        placeholder="e.g. Eiffel Tower"
        value={name}
        onChangeText={setName}
        error={errors.name}
      />

      {/* Set Number + Price — side by side */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>
          <TextField
            label="Set Number *"
            placeholder="e.g. 10307"
            value={number}
            onChangeText={setNumber}
            error={errors.number}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.rowSpacer} />
        <View style={styles.rowHalf}>
          <TextField
            label="Price (€) *"
            placeholder="0.00"
            value={price}
            onChangeText={setPrice}
            error={errors.price}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      {/* Theme + Piece Count — side by side */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>
          <TextField
            label="Theme *"
            placeholder="e.g. Icons"
            value={theme}
            onChangeText={setTheme}
            error={errors.theme}
          />
        </View>
        <View style={styles.rowSpacer} />
        <View style={styles.rowHalf}>
          <TextField
            label="Piece Count *"
            placeholder="e.g. 10001"
            value={pieceCount}
            onChangeText={setPieceCount}
            error={errors.pieceCount}
            keyboardType="numeric"
          />
        </View>
      </View>

      {/* Set Image — full width */}
      <TextField
        label="Set Image Url"
        placeholder="https://..."
        value={imageUrl}
        onChangeText={setImageUrl}
        optional={true}
      />

      {/* Stores + Retirement date — side by side */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>
          <TextField
            label="Available Stores"
            placeholder="e.g. Smyths"
            value={stores}
            onChangeText={setStores}
            optional={true}
          />
        </View>
        <View style={styles.rowSpacer} />
        <View style={styles.rowHalf}>
          <DatePicker 
            label='Retire Date'
            value={retireDate}
            onChange={setRetireDate}
            optional={true} />
        </View>
      </View>

      {/* Notes — full width */}
      <TextField
        label="Add Notes"
        placeholder="Add notes about a set"
        value={note}
        onChangeText={setNote}
        optional={true}
        lineNo={4}
      />

      {/* Submit button */}
      <Button label='Add to Wishlist' onPress={handleSubmit} />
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
    paddingTop: Spacing.lg,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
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
