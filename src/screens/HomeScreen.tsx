import React, { useCallback, useMemo, useState } from "react";
import { View, Text, StyleSheet, Alert, Vibration } from "react-native";
import { theme } from "../constants/theme";
import { Button } from "../components/common/Button";
import { ImageUploader, ImageData as PickerImageData } from "../components/ImageUploader";
import { mockApiService } from "../services/mockApi";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

export default function HomeScreen({ navigation }: any) {
  const [image, setImage] = useState<PickerImageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => !!image && !loading, [image, loading]);

  const handleSubmit = useCallback(async () => {
    if (!image) return;
    setLoading(true);
    Vibration.vibrate(50);
    setError(null);
    try {
      const result = await mockApiService.detectDisease({
        uri: image.uri,
        type: image.type,
        fileName: image.fileName,
        fileSize: image.fileSize,
        width: image.width,
        height: image.height,
      });

      navigation.navigate("Result", {
        disease: result.disease,
        confidence: result.confidence,
        image: image.uri,
      });
    } catch (e: any) {
      let message = "Failed to upload image.";
      try {
        const parsed = JSON.parse(e?.message ?? "{}");
        message = parsed?.message || message;
      } catch {}
      setError(message);
      Alert.alert("Upload Error", message);
    } finally {
      setLoading(false);
    }
  }, [image, navigation]);

  return (
    <View style={styles.container}>
      <Text style={styles.title} testID="home-title">Disease Detection</Text>
      <Text style={styles.subtitle}>Upload a plant image to detect possible diseases.</Text>

      <View style={styles.content}>
        <ImageUploader
          onImageSelected={setImage}
          selectedImage={image}
          testID="image-uploader"
        />

        {error ? (
          <Text style={styles.errorText} testID="home-error">{error}</Text>
        ) : null}

        {loading ? (
          <View style={{ alignItems: 'center' }}>
            <LoadingSpinner size="lg" testID="home-submitting" />
          </View>
        ) : null}

        <Button
          title={loading ? "Submitting" : "Submit"}
          onPress={handleSubmit}
          disabled={!canSubmit}
          loading={loading}
          variant="primary"
          fullWidth
          testID="home-submit"
          style={styles.submitBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg },
  title: {
    fontSize: theme.fontSize["2xl"],
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    textAlign: "center",
    marginTop: theme.spacing.xl,
  },
  subtitle: {
    fontSize: theme.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  content: { gap: theme.spacing.lg },
  submitBtn: { marginTop: theme.spacing.lg },
  errorText: { color: theme.colors.error || "#ef4444", textAlign: "center" },
  loadingText: { color: theme.colors.textSecondary, textAlign: "center" },
});
