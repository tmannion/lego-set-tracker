import { useColors, useThemedStyles } from '@/context/AppearanceContext';
import Button from '@/components/ui/Button';
import { FontSize, Radius, Spacing, type Palette } from '@/constants/theme';
import { LookupError, SetLookup, lookupBarcode, lookupSet } from '@/lib/brickset';
import { parseScannedCode } from '@/lib/scanCode';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function Scan() {
  const Colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const [permission, requestPermission] = useCameraPermissions();
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // The camera fires many events per second; only handle one scan at a time.
  const isBusy = useRef(false);

  const handleScan = async ({ data }: BarcodeScanningResult) => {
    if (isBusy.current) return;
    const scanned = parseScannedCode(data);

    if (scanned.kind === 'unknown') {
      setMessage(`No set number in this code: "${scanned.text.slice(0, 80)}"`);
      return;
    }

    isBusy.current = true;
    setIsLookingUp(true);
    setMessage(null);
    try {
      const found: SetLookup =
        scanned.kind === 'barcode' ? await lookupBarcode(scanned.code) : await lookupSet(scanned.number);
      router.replace({ pathname: '/set/new', params: { prefill: JSON.stringify(found) } });
    } catch (error) {
      setMessage(error instanceof LookupError ? error.message : 'Lookup failed. Try again.');
      isBusy.current = false;
    } finally {
      setIsLookingUp(false);
    }
  };

  if (!permission) {
    return <View style={styles.centered} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Camera needed</Text>
        <Text style={styles.text}>Allow the camera to scan a box barcode or instructions QR code.</Text>
        <View style={styles.buttonWrap}>
          <Button label="Allow camera" onPress={requestPermission} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'qr'] }}
        onBarcodeScanned={isLookingUp ? undefined : handleScan}
      />
      <View style={styles.frame} pointerEvents="none" />
      <View style={styles.panel}>
        {isLookingUp ? (
          <ActivityIndicator color={Colors.accent} />
        ) : (
          <Text style={styles.panelText}>{message ?? 'Point at the barcode on the box or the QR code on the instructions.'}</Text>
        )}
      </View>
    </View>
  );
}

const makeStyles = (Colors: Palette) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.textPrimary,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundDark,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  text: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
  buttonWrap: {
    alignSelf: 'stretch',
  },
  frame: {
    position: 'absolute',
    top: '30%',
    left: Spacing.xl,
    right: Spacing.xl,
    height: 160,
    borderWidth: 3,
    borderColor: Colors.onAccent,
    borderRadius: Radius.lg,
  },
  panel: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    bottom: Spacing.xl,
    minHeight: 56,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelText: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
});
